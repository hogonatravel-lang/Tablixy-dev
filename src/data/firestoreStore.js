/**
 * Firestore-backed store with in-memory cache (sync API preserved for React components).
 * Realtime: orders + service_requests only (cost Rule 1).
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { paginate } from "../lib/dataAccess";
import {
  ALL_HOTELS,
  MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_STAFF,
  INITIAL_FEEDBACK,
  ROOMS,
  ALL_INITIAL_TABLES,
  HOTEL,
  generateOrderNumber,
  calcTax,
} from "./dummyData";

const META_SEED = "meta/seeded";

const cache = {
  hotels: [],
  items: [],
  orders: [],
  staff: [],
  feedback: [],
  rooms: [],
  tables: [],
  sessions: {},
  menuCache: {},
  serviceRequests: [],
  attendance: {},
  dailyAnalytics: {},
  users: [],
};

let initialized = false;
const unsubscribers = [];

const notify = (channel) => {
  window.dispatchEvent(new CustomEvent("tablixy-data", { detail: { channel } }));
};

const col = (name) => collection(db, name);

const loadCollection = async (name) => {
  const snap = await getDocs(col(name));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

const persist = async (name, id, data) => {
  await setDoc(doc(db, name, id), data, { merge: true });
};

const seedIfNeeded = async () => {
  const seededRef = doc(db, ...META_SEED.split("/"));
  const seededSnap = await getDoc(seededRef);
  if (seededSnap.exists()) return;

  const batch = writeBatch(db);
  ALL_HOTELS.forEach((h) => batch.set(doc(db, "hotels", h.hotelId), h));
  MENU_ITEMS.forEach((i) => batch.set(doc(db, "menuItems", i.id), i));
  INITIAL_ORDERS.forEach((o) => batch.set(doc(db, "orders", o.id), o));
  INITIAL_STAFF.forEach((s) => batch.set(doc(db, "staff", s.id), s));
  INITIAL_FEEDBACK.forEach((f) => batch.set(doc(db, "feedback", f.id), f));
  ROOMS.forEach((r) => batch.set(doc(db, "rooms", r.id), r));
  ALL_INITIAL_TABLES.forEach((t) => batch.set(doc(db, "tables", t.id), t));
  batch.set(seededRef, { seededAt: Date.now(), version: 1 });
  await batch.commit();
};

const loadAllIntoCache = async () => {
  const [hotels, items, orders, staff, feedback, rooms, tables, serviceRequests, users] =
    await Promise.all([
      loadCollection("hotels"),
      loadCollection("menuItems"),
      loadCollection("orders"),
      loadCollection("staff"),
      loadCollection("feedback"),
      loadCollection("rooms"),
      loadCollection("tables"),
      loadCollection("serviceRequests"),
      loadCollection("users"),
    ]);

  cache.hotels = hotels.length ? hotels : ALL_HOTELS;
  cache.items = items.length ? items : MENU_ITEMS;
  cache.orders = orders.length ? orders : INITIAL_ORDERS;
  cache.staff = staff.length ? staff : INITIAL_STAFF;
  cache.feedback = feedback.length ? feedback : INITIAL_FEEDBACK;
  cache.rooms = rooms.length ? rooms : ROOMS;
  cache.tables = tables.length ? tables : ALL_INITIAL_TABLES;
  cache.serviceRequests = serviceRequests;
  cache.users = users;
};

const setupRealtimeListeners = () => {
  unsubscribers.forEach((u) => u());
  unsubscribers.length = 0;

  const ordersQ = query(col("orders"), orderBy("createdAt", "desc"));
  unsubscribers.push(
    onSnapshot(ordersQ, (snap) => {
      cache.orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      notify("orders");
    })
  );

  const srQ = query(col("serviceRequests"), orderBy("createdAt", "desc"));
  unsubscribers.push(
    onSnapshot(srQ, (snap) => {
      cache.serviceRequests = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      notify("service_requests");
    })
  );
};

export const initFirestoreStore = async () => {
  if (initialized) return;
  await seedIfNeeded();
  await loadAllIntoCache();
  setupRealtimeListeners();
  initialized = true;
};

export const subscribeRealtime = (channel, cb) => {
  const handler = (e) => {
    const ch = e.detail?.channel;
    if (!ch || ch === channel) cb();
  };
  window.addEventListener("tablixy-data", handler);
  return () => window.removeEventListener("tablixy-data", handler);
};

export const subscribeData = subscribeRealtime;

// ─── Hotels ───────────────────────────────────────────────
export const getAllHotels = () => cache.hotels;
export const getHotel = (hotelId) => {
  const hotels = cache.hotels;
  return hotelId ? hotels.find((h) => h.hotelId === hotelId) : hotels[0];
};
export const getPublicHotel = (hotelId) => {
  const h = getHotel(hotelId);
  if (!h || h.verificationStatus !== "VERIFIED") return null;
  return h;
};
export const updateHotel = (hotelId, patch) => {
  const next = cache.hotels.map((h) => (h.hotelId === hotelId ? { ...h, ...patch } : h));
  cache.hotels = next;
  const updated = next.find((h) => h.hotelId === hotelId);
  if (updated) persist("hotels", hotelId, updated);
  return updated;
};
export const updateHotelTheme = (hotelId, theme) =>
  updateHotel(hotelId, { theme: { ...getHotel(hotelId)?.theme, ...theme } });
export const verifyHotel = (hotelId, approved) =>
  updateHotel(hotelId, {
    verificationStatus: approved ? "VERIFIED" : "REJECTED",
    subscriptionStatus: approved ? "ACTIVE" : "SUSPENDED",
  });
export const isHotelVerified = (hotelId) =>
  getHotel(hotelId)?.verificationStatus === "VERIFIED";

const bumpMenuVersion = (hotelId) => {
  const hotel = getHotel(hotelId);
  if (!hotel) return;
  updateHotel(hotelId, { menuVersion: (hotel.menuVersion || 1) + 1 });
};

// ─── Menu ─────────────────────────────────────────────────
export const getItems = (includeDeleted = false) => {
  const items = cache.items;
  return includeDeleted ? items : items.filter((i) => !i.isDeleted);
};

export const getMenuForCustomer = (hotelId) => {
  const hotel = getHotel(hotelId);
  const version = hotel?.menuVersion || 1;
  const entry = cache.menuCache[hotelId];
  if (entry?.version === version) {
    return entry.items.filter((i) => i.available && !i.isDeleted);
  }
  const items = getItems().filter((i) => i.available);
  cache.menuCache[hotelId] = { version, items, cachedAt: Date.now() };
  return items;
};

export const saveItem = (item, hotelId = HOTEL.hotelId) => {
  if (item.id) {
    cache.items = cache.items.map((i) =>
      i.id === item.id ? { ...i, ...item, isDeleted: false } : i
    );
    persist("menuItems", item.id, cache.items.find((i) => i.id === item.id));
  } else {
    const created = {
      ...item,
      id: "m" + Date.now(),
      price: Number(item.price),
      isDeleted: false,
      available: item.available !== false,
    };
    cache.items = [created, ...cache.items];
    persist("menuItems", created.id, created);
  }
  bumpMenuVersion(hotelId);
  return cache.items;
};

export const toggleItemAvailability = (id, hotelId = HOTEL.hotelId) => {
  cache.items = cache.items.map((i) => (i.id === id ? { ...i, available: !i.available } : i));
  const item = cache.items.find((i) => i.id === id);
  if (item) persist("menuItems", id, item);
  bumpMenuVersion(hotelId);
  return cache.items;
};

export const softDeleteItem = (id, hotelId = HOTEL.hotelId) => {
  cache.items = cache.items.map((i) => (i.id === id ? { ...i, isDeleted: true } : i));
  const item = cache.items.find((i) => i.id === id);
  if (item) persist("menuItems", id, item);
  bumpMenuVersion(hotelId);
  return cache.items;
};

export const deleteItem = softDeleteItem;

// ─── Orders ───────────────────────────────────────────────
export const getOrders = (hotelId) => {
  const list = hotelId ? cache.orders.filter((o) => o.hotelId === hotelId) : cache.orders;
  return [...list].sort((a, b) => b.createdAt - a.createdAt);
};

export const getOrdersPaginated = (hotelId, page = 1) => paginate(getOrders(hotelId), page);

export const getOrderById = (orderId) =>
  cache.orders.find((o) => o.id === orderId || o.orderNumber === orderId) || null;

export const getActiveTableOrder = (hotelId, tableNo) => {
  const active = ["placed", "accepted", "preparing", "ready", "delivered"];
  return getOrders(hotelId).find(
    (o) =>
      o.source !== "room" &&
      String(o.tableNo) === String(tableNo) &&
      active.includes(o.status) &&
      o.paymentStatus !== "paid"
  );
};

export const getActiveRoomOrder = (hotelId, roomNo) => {
  const active = ["placed", "accepted", "preparing", "ready", "delivered"];
  return getOrders(hotelId).find(
    (o) =>
      o.source === "room" &&
      String(o.roomNo) === String(roomNo) &&
      active.includes(o.status) &&
      o.paymentStatus !== "paid"
  );
};

export const addOrder = (order) => {
  const orderNumber = order.orderNumber || generateOrderNumber();
  const subtotal = order.subtotal ?? order.items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = order.tax ?? calcTax(subtotal);
  const created = {
    ...order,
    id: orderNumber,
    orderNumber,
    subtotal,
    tax,
    totalAmount: order.totalAmount ?? subtotal + tax,
    status: order.status || "placed",
    paymentStatus: order.paymentStatus || "pending",
    createdAt: order.createdAt || Date.now(),
    tableNumber: order.tableNumber ?? order.tableNo,
    notes: order.notes || "",
  };
  cache.orders = [created, ...cache.orders];
  persist("orders", created.id, created);
  notify("orders");
  return created;
};

export const appendToOrder = (orderId, newItems) => {
  const order = getOrderById(orderId);
  if (!order) return null;
  const merged = [...order.items];
  newItems.forEach((ni) => {
    const ex = merged.find((m) => m.id === ni.id);
    if (ex) ex.qty += ni.qty;
    else merged.push(ni);
  });
  const subtotal = merged.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = calcTax(subtotal);
  return updateOrder(orderId, { items: merged, subtotal, tax, totalAmount: subtotal + tax });
};

export const updateOrder = (orderId, patch) => {
  cache.orders = cache.orders.map((o) =>
    o.id === orderId || o.orderNumber === orderId ? { ...o, ...patch } : o
  );
  const updated = cache.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (updated) {
    persist("orders", updated.id, updated);
    notify("orders");
  }
  return updated;
};

// ─── Service requests ─────────────────────────────────────
export const getServiceRequests = (hotelId, pendingOnly = false) => {
  let list = hotelId
    ? cache.serviceRequests.filter((r) => r.hotelId === hotelId)
    : cache.serviceRequests;
  if (pendingOnly) list = list.filter((r) => r.status === "pending");
  return [...list].sort((a, b) => b.createdAt - a.createdAt);
};

export const addServiceRequest = (req) => {
  const created = {
    ...req,
    source: req.source || (req.roomNo ? "room" : "table"),
    id: "sr" + Date.now(),
    status: "pending",
    createdAt: Date.now(),
  };
  cache.serviceRequests = [created, ...cache.serviceRequests];
  persist("serviceRequests", created.id, created);
  notify("service_requests");
  return created;
};

export const resolveServiceRequest = (id) => {
  cache.serviceRequests = cache.serviceRequests.map((r) =>
    r.id === id ? { ...r, status: "done" } : r
  );
  const updated = cache.serviceRequests.find((r) => r.id === id);
  if (updated) persist("serviceRequests", id, updated);
  notify("service_requests");
};

// ─── Staff ────────────────────────────────────────────────
export const getStaff = (hotelId, page) => {
  const staff = cache.staff.filter((s) => !s.isDeleted);
  const list = hotelId ? staff.filter((s) => s.hotelId === hotelId) : staff;
  return page ? paginate(list, page) : list;
};

export const toggleStaffVerified = (staffId) => {
  cache.staff = cache.staff.map((s) =>
    s.id === staffId ? { ...s, verified: !s.verified } : s
  );
  const s = cache.staff.find((x) => x.id === staffId);
  if (s) persist("staff", staffId, s);
  return cache.staff;
};

export const softDeleteStaff = (staffId) => {
  cache.staff = cache.staff.map((s) => (s.id === staffId ? { ...s, isDeleted: true } : s));
  const s = cache.staff.find((x) => x.id === staffId);
  if (s) persist("staff", staffId, s);
};

// ─── Attendance (local cache — not realtime) ──────────────
export const staffCheckIn = (staffId, hotelId) => {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${hotelId}_${today}`;
  const day = cache.attendance[key] || { date: today, hotelId, entries: [] };
  if (!day.entries.find((e) => e.staffId === staffId && !e.checkOut)) {
    day.entries.push({ staffId, checkIn: Date.now(), checkOut: null });
  }
  cache.attendance[key] = day;
  persist("attendance", key, day);
  cache.staff = cache.staff.map((s) => (s.id === staffId ? { ...s, present: true } : s));
  const s = cache.staff.find((x) => x.id === staffId);
  if (s) persist("staff", staffId, s);
};

export const staffCheckOut = (staffId, hotelId) => {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${hotelId}_${today}`;
  const day = cache.attendance[key];
  if (day) {
    day.entries = day.entries.map((e) =>
      e.staffId === staffId && !e.checkOut ? { ...e, checkOut: Date.now() } : e
    );
    cache.attendance[key] = day;
    persist("attendance", key, day);
  }
  cache.staff = cache.staff.map((s) => (s.id === staffId ? { ...s, present: false } : s));
  const s = cache.staff.find((x) => x.id === staffId);
  if (s) persist("staff", staffId, s);
};

export const getAttendance = (hotelId, date) => {
  const today = date || new Date().toISOString().slice(0, 10);
  return cache.attendance[`${hotelId}_${today}`] || { date: today, entries: [] };
};

export const getMonthlyAttendance = (hotelId) =>
  Object.values(cache.attendance).filter((r) => r.hotelId === hotelId);

// ─── Tables ───────────────────────────────────────────────
export const getTables = (hotelId) =>
  cache.tables.filter((t) => !t.isDeleted && (!hotelId || t.hotelId === hotelId));

export const saveTable = (table, hotelId = HOTEL.hotelId) => {
  if (table.id) {
    cache.tables = cache.tables.map((t) => (t.id === table.id ? { ...t, ...table } : t));
    const t = cache.tables.find((x) => x.id === table.id);
    if (t) persist("tables", t.id, t);
    return cache.tables;
  }
  const num = cache.tables.filter((t) => t.hotelId === hotelId && !t.isDeleted).length + 1;
  const created = {
    ...table,
    id: "t" + Date.now(),
    hotelId,
    number: table.number || num,
    qrToken: `tok_${hotelId}_T${num}_${Date.now().toString(36).slice(-4)}`,
    isDeleted: false,
  };
  cache.tables = [...cache.tables, created];
  persist("tables", created.id, created);
  return created;
};

export const softDeleteTable = (tableId) => {
  cache.tables = cache.tables.map((t) => (t.id === tableId ? { ...t, isDeleted: true } : t));
  const t = cache.tables.find((x) => x.id === tableId);
  if (t) persist("tables", tableId, t);
};

export const getQRUrl = (hotelId, table) =>
  `${window.location.origin}/menu/${hotelId}?table=${table.number}&token=${table.qrToken}`;

export const getRoomQRUrl = (hotelId, room) =>
  `${window.location.origin}/room/${hotelId}?room=${room.number}&token=${room.qrToken}`;

// ─── Rooms ────────────────────────────────────────────────
export const getRooms = (hotelId) => {
  const rooms = cache.rooms;
  return hotelId ? rooms.filter((r) => r.hotelId === hotelId) : rooms;
};

export const getRoomByNumber = (hotelId, roomNo) =>
  getRooms(hotelId).find((r) => String(r.number) === String(roomNo)) || null;

export const saveRoom = (patch, hotelId) => {
  const number = patch.number || getRooms(hotelId).length + 101;
  const room = {
    id: patch.id || `r${hotelId}_${number}`,
    hotelId,
    number,
    type: patch.type || "Standard",
    floor: patch.floor || Math.floor(number / 100) || 1,
    status: patch.status || "vacant",
    rate: patch.rate || 3200,
    qrToken: patch.qrToken || `tok_${hotelId}_R${number}`,
  };
  cache.rooms = [...cache.rooms, room];
  persist("rooms", room.id, room);
  return room;
};

export const updateRoomStatus = (roomId, status) => {
  cache.rooms = cache.rooms.map((r) => (r.id === roomId ? { ...r, status } : r));
  const r = cache.rooms.find((x) => x.id === roomId);
  if (r) persist("rooms", roomId, r);
};

// ─── Feedback ─────────────────────────────────────────────
export const getFeedback = (hotelId, page) => {
  const list = hotelId ? cache.feedback.filter((f) => f.hotelId === hotelId) : cache.feedback;
  return page ? paginate(list, page) : list;
};

export const addFeedback = (feedback) => {
  const created = { ...feedback, id: "fb" + Date.now(), createdAt: Date.now() };
  cache.feedback = [created, ...cache.feedback];
  persist("feedback", created.id, created);
  return created;
};

export const getHotelRating = (hotelId) => {
  const fb = getFeedback(hotelId);
  if (!fb.length) return 0;
  return (fb.reduce((s, f) => s + (f.overall || f.rating), 0) / fb.length).toFixed(1);
};

// ─── Analytics & sessions (cache only) ────────────────────
export const getDailyAnalytics = (hotelId, date) => {
  const d = date || new Date().toISOString().slice(0, 10);
  return cache.dailyAnalytics[`${hotelId}_${d}`] || null;
};

export const upsertDailyAnalytics = (hotelId, patch) => {
  const d = new Date().toISOString().slice(0, 10);
  const key = `${hotelId}_${d}`;
  cache.dailyAnalytics[key] = { hotelId, date: d, ...cache.dailyAnalytics[key], ...patch };
  persist("dailyAnalytics", key, cache.dailyAnalytics[key]);
  return cache.dailyAnalytics[key];
};

export const getTableSession = (hotelId, tableNo) =>
  cache.sessions[`${hotelId}_${tableNo}`] || null;

export const setTableSession = (hotelId, tableNo, session) => {
  cache.sessions[`${hotelId}_${tableNo}`] = session;
};

export const clearTableSession = (hotelId, tableNo) => {
  delete cache.sessions[`${hotelId}_${tableNo}`];
};

// ─── Users / registration ─────────────────────────────────
export const getRegisteredUsers = () => cache.users;

export const getRegisteredUser = (email) =>
  cache.users.find((u) => u.email === email.trim().toLowerCase());

export const saveRegisteredUser = (user) => {
  cache.users = [...cache.users.filter((u) => u.uid !== user.uid), user];
  persist("users", user.uid, user);
};

export const registerHotel = (data) => {
  const hotelId = "HTL-" + Math.floor(100000 + Math.random() * 900000);
  const hotel = {
    hotelId,
    hotelName: data.hotelName,
    ownerName: data.ownerName,
    email: data.email,
    phone: data.phone || "",
    address: data.address || "",
    gst: data.gst || "",
    upi: data.upi || "",
    bankDetails: data.bankDetails || {},
    logo:
      data.logo ||
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&q=80",
    theme: {
      primary: data.primaryColor || "#00ff66",
      secondary: "#05100a",
      accent: "#05100a",
    },
    hotelType: data.hotelType || "restaurant_only",
    tables: Number(data.tables) || 4,
    rooms: Number(data.rooms) || 0,
    verificationStatus: "UNVERIFIED",
    subscriptionStatus: "PENDING",
    subscriptionPlan: "Starter",
    menuVersion: 1,
    occupiedTables: [],
    occupiedRooms: [],
    createdAt: Date.now(),
  };

  cache.hotels = [...cache.hotels, hotel];
  persist("hotels", hotelId, hotel);

  const newTables = Array.from({ length: hotel.tables }, (_, i) => ({
    id: `t${hotelId}_${i + 1}`,
    hotelId,
    number: i + 1,
    capacity: 4,
    status: "vacant",
    section: "Main Hall",
    qrToken: `tok_${hotelId}_T${i + 1}`,
    isDeleted: false,
  }));
  cache.tables = [...cache.tables, ...newTables];
  newTables.forEach((t) => persist("tables", t.id, t));

  if (hotel.rooms > 0) {
    const newRooms = Array.from({ length: hotel.rooms }, (_, i) => {
      const floor = Math.floor(i / 8) + 1;
      const numOnFloor = (i % 8) + 1;
      const number = floor * 100 + numOnFloor;
      return {
        id: `r${hotelId}_${number}`,
        hotelId,
        number,
        type: i % 3 === 0 ? "Suite" : i % 2 === 0 ? "Deluxe" : "Standard",
        floor,
        status: "vacant",
        rate: i % 3 === 0 ? 7800 : i % 2 === 0 ? 4500 : 3200,
        qrToken: `tok_${hotelId}_R${number}`,
      };
    });
    cache.rooms = [...cache.rooms, ...newRooms];
    newRooms.forEach((r) => persist("rooms", r.id, r));
  }

  return hotel;
};

export const registerOwner = ({ email, password, name, hotelId, uid }) => {
  const normalized = email.trim().toLowerCase();
  if (cache.users.some((u) => u.email === normalized)) {
    return { ok: false, error: "Email already registered" };
  }
  const user = {
    uid: uid || `own-${Date.now()}`,
    email: normalized,
    password,
    role: "owner",
    name,
    hotelId,
  };
  saveRegisteredUser(user);
  return { ok: true, user };
};

export const joinHotelAsStaff = ({ email, password, name, hotelId, role, uid }) => {
  const hotel = getHotel(hotelId);
  if (!hotel) return { ok: false, error: "Invalid Hotel ID. Check with your owner." };

  const normalized = email.trim().toLowerCase();
  if (cache.users.some((u) => u.email === normalized)) {
    return { ok: false, error: "Email already registered" };
  }

  const staffRole =
    role === "kitchen_staff" ? "kitchen" : role === "manager" ? "manager" : "waiter";

  const staffId = uid || `stf-${Date.now()}`;
  const staffMember = {
    id: staffId,
    name,
    email: normalized,
    hotelId,
    role: staffRole,
    verified: role === "manager",
    present: false,
    daysWorked: 0,
    leavesTaken: 0,
    isDeleted: false,
  };

  const user = { uid: staffId, email: normalized, password, role, name, hotelId };

  cache.staff = [...cache.staff, staffMember];
  persist("staff", staffId, staffMember);
  saveRegisteredUser(user);
  return { ok: true, user };
};

export const resetDemoData = async () => {
  const seededRef = doc(db, ...META_SEED.split("/"));
  await setDoc(seededRef, { seededAt: 0 });
  initialized = false;
  await initFirestoreStore();
};

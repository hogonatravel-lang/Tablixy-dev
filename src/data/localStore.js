import { paginate } from "../lib/dataAccess";
import {
  HOTEL,
  ALL_HOTELS,
  MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_STAFF,
  INITIAL_FEEDBACK,
  ROOMS,
  TABLES,
  ALL_INITIAL_TABLES,
  generateOrderNumber,
  calcTax,
} from "./dummyData";

const KEYS = {
  hotels: "tablixy_hotels",
  items: "tablixy_items",
  orders: "tablixy_orders",
  staff: "tablixy_staff",
  feedback: "tablixy_feedback",
  rooms: "tablixy_rooms",
  tables: "tablixy_tables",
  sessions: "tablixy_sessions",
  menuCache: "tablixy_menu_cache",
  serviceRequests: "tablixy_service_requests",
  attendance: "tablixy_attendance",
  dailyAnalytics: "tablixy_daily_analytics",
  users: "tablixy_users",
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value, channel) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("tablixy-data", { detail: { key, channel } }));
};

/** Rule 1: Realtime listeners only for orders, kitchen, service_requests */
export const subscribeRealtime = (channel, cb) => {
  const handler = (e) => {
    const ch = e.detail?.channel;
    if (!ch || ch === channel) cb();
  };
  window.addEventListener("tablixy-data", handler);
  return () => window.removeEventListener("tablixy-data", handler);
};

/** Normal fetch — no realtime (Rule 1) */
export const subscribeData = subscribeRealtime;

const bumpMenuVersion = (hotelId) => {
  const hotel = getHotel(hotelId);
  if (!hotel) return;
  updateHotel(hotelId, { menuVersion: (hotel.menuVersion || 1) + 1 });
};

// ─── Hotels ───────────────────────────────────────────────
export const getAllHotels = () => read(KEYS.hotels, ALL_HOTELS);

export const getHotel = (hotelId) => {
  const hotels = getAllHotels();
  return hotelId ? hotels.find((h) => h.hotelId === hotelId) : hotels[0];
};

export const getPublicHotel = (hotelId) => {
  const h = getHotel(hotelId);
  if (!h || h.verificationStatus !== "VERIFIED") return null;
  return h;
};

export const updateHotel = (hotelId, patch) => {
  const next = getAllHotels().map((h) =>
    h.hotelId === hotelId ? { ...h, ...patch } : h
  );
  write(KEYS.hotels, next);
  return next.find((h) => h.hotelId === hotelId);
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

// ─── Menu (Rule 2: cache + version) ─────────────────────
export const getItems = (includeDeleted = false) => {
  const items = read(KEYS.items, MENU_ITEMS);
  return includeDeleted ? items : items.filter((i) => !i.isDeleted);
};

/** Customer menu — cached, available only, no login (Rule 6) */
export const getMenuForCustomer = (hotelId) => {
  const hotel = getHotel(hotelId);
  const cache = read(KEYS.menuCache, {});
  const version = hotel?.menuVersion || 1;
  const entry = cache[hotelId];

  if (entry?.version === version) {
    return entry.items.filter((i) => i.available && !i.isDeleted);
  }

  const items = getItems().filter((i) => i.available);
  cache[hotelId] = { version, items, cachedAt: Date.now() };
  write(KEYS.menuCache, cache);
  return items;
};

export const saveItem = (item, hotelId = HOTEL.hotelId) => {
  const items = read(KEYS.items, MENU_ITEMS);
  if (item.id) {
    const next = items.map((i) => (i.id === item.id ? { ...i, ...item, isDeleted: false } : i));
    write(KEYS.items, next);
    bumpMenuVersion(hotelId);
    return next;
  }
  const created = {
    ...item,
    id: "m" + Date.now(),
    price: Number(item.price),
    isDeleted: false,
    available: item.available !== false,
  };
  write(KEYS.items, [created, ...items]);
  bumpMenuVersion(hotelId);
  return [created, ...items];
};

export const toggleItemAvailability = (id, hotelId = HOTEL.hotelId) => {
  const items = read(KEYS.items, MENU_ITEMS);
  const next = items.map((i) =>
    i.id === id ? { ...i, available: !i.available } : i
  );
  write(KEYS.items, next);
  bumpMenuVersion(hotelId);
  return next;
};

/** Rule 9: Soft delete */
export const softDeleteItem = (id, hotelId = HOTEL.hotelId) => {
  const items = read(KEYS.items, MENU_ITEMS);
  const next = items.map((i) => (i.id === id ? { ...i, isDeleted: true } : i));
  write(KEYS.items, next);
  bumpMenuVersion(hotelId);
  return next;
};

export const deleteItem = softDeleteItem;

// ─── Orders (realtime channel) ──────────────────────────
export const getOrders = (hotelId) => {
  const orders = read(KEYS.orders, INITIAL_ORDERS);
  const list = hotelId ? orders.filter((o) => o.hotelId === hotelId) : orders;
  return list.sort((a, b) => b.createdAt - a.createdAt);
};

export const getOrdersPaginated = (hotelId, page = 1) =>
  paginate(getOrders(hotelId), page);

export const getOrderById = (orderId) =>
  getOrders().find((o) => o.id === orderId || o.orderNumber === orderId) || null;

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
  write(KEYS.orders, [created, ...getOrders()], "orders");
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
  const next = getOrders().map((o) =>
    o.id === orderId || o.orderNumber === orderId ? { ...o, ...patch } : o
  );
  write(KEYS.orders, next, "orders");
  return next.find((o) => o.id === orderId || o.orderNumber === orderId);
};

// ─── Service requests (realtime — Rule 1) ───────────────
export const getServiceRequests = (hotelId, pendingOnly = false) => {
  const all = read(KEYS.serviceRequests, []);
  let list = hotelId ? all.filter((r) => r.hotelId === hotelId) : all;
  if (pendingOnly) list = list.filter((r) => r.status === "pending");
  return list.sort((a, b) => b.createdAt - a.createdAt);
};

export const addServiceRequest = (req) => {
  const created = {
    ...req,
    source: req.source || (req.roomNo ? "room" : "table"),
    id: "sr" + Date.now(),
    status: "pending",
    createdAt: Date.now(),
  };
  write(KEYS.serviceRequests, [created, ...read(KEYS.serviceRequests, [])], "service_requests");
  return created;
};

export const resolveServiceRequest = (id) => {
  const next = read(KEYS.serviceRequests, []).map((r) =>
    r.id === id ? { ...r, status: "done" } : r
  );
  write(KEYS.serviceRequests, next, "service_requests");
};

// ─── Staff ──────────────────────────────────────────────
export const getStaff = (hotelId, page) => {
  const staff = read(KEYS.staff, INITIAL_STAFF).filter((s) => !s.isDeleted);
  const list = hotelId ? staff.filter((s) => s.hotelId === hotelId) : staff;
  return page ? paginate(list, page) : list;
};

export const toggleStaffVerified = (staffId) => {
  const next = read(KEYS.staff, INITIAL_STAFF).map((s) =>
    s.id === staffId ? { ...s, verified: !s.verified } : s
  );
  write(KEYS.staff, next);
  return next;
};

export const softDeleteStaff = (staffId) => {
  const next = read(KEYS.staff, INITIAL_STAFF).map((s) =>
    s.id === staffId ? { ...s, isDeleted: true } : s
  );
  write(KEYS.staff, next);
};

// ─── Attendance ─────────────────────────────────────────
export const staffCheckIn = (staffId, hotelId) => {
  const today = new Date().toISOString().slice(0, 10);
  const records = read(KEYS.attendance, {});
  const key = `${hotelId}_${today}`;
  const day = records[key] || { date: today, hotelId, entries: [] };
  if (!day.entries.find((e) => e.staffId === staffId && !e.checkOut)) {
    day.entries.push({ staffId, checkIn: Date.now(), checkOut: null });
  }
  records[key] = day;
  write(KEYS.attendance, records);
  const staff = read(KEYS.staff, INITIAL_STAFF).map((s) =>
    s.id === staffId ? { ...s, present: true } : s
  );
  write(KEYS.staff, staff);
};

export const staffCheckOut = (staffId, hotelId) => {
  const today = new Date().toISOString().slice(0, 10);
  const records = read(KEYS.attendance, {});
  const key = `${hotelId}_${today}`;
  const day = records[key];
  if (day) {
    day.entries = day.entries.map((e) =>
      e.staffId === staffId && !e.checkOut ? { ...e, checkOut: Date.now() } : e
    );
    records[key] = day;
    write(KEYS.attendance, records);
  }
  const staff = read(KEYS.staff, INITIAL_STAFF).map((s) =>
    s.id === staffId ? { ...s, present: false } : s
  );
  write(KEYS.staff, staff);
};

export const getAttendance = (hotelId, date) => {
  const records = read(KEYS.attendance, {});
  const today = date || new Date().toISOString().slice(0, 10);
  return records[`${hotelId}_${today}`] || { date: today, entries: [] };
};

export const getMonthlyAttendance = (hotelId) => {
  const records = read(KEYS.attendance, {});
  return Object.values(records).filter((r) => r.hotelId === hotelId);
};

// ─── Tables (Rule 4: dynamic QR — store token only) ────
export const getTables = (hotelId) =>
  read(KEYS.tables, ALL_INITIAL_TABLES).filter(
    (t) => !t.isDeleted && (!hotelId || t.hotelId === hotelId)
  );

export const saveTable = (table, hotelId = HOTEL.hotelId) => {
  const tables = read(KEYS.tables, ALL_INITIAL_TABLES);
  if (table.id) {
    const next = tables.map((t) => (t.id === table.id ? { ...t, ...table } : t));
    write(KEYS.tables, next);
    return next;
  }
  const num = tables.filter((t) => t.hotelId === hotelId && !t.isDeleted).length + 1;
  const created = {
    ...table,
    id: "t" + Date.now(),
    hotelId,
    number: table.number || num,
    qrToken: `tok_${hotelId}_T${num}_${Date.now().toString(36).slice(-4)}`,
    isDeleted: false,
  };
  write(KEYS.tables, [...tables, created]);
  return created;
};

export const softDeleteTable = (tableId) => {
  const next = read(KEYS.tables, TABLES).map((t) =>
    t.id === tableId ? { ...t, isDeleted: true } : t
  );
  write(KEYS.tables, next);
};

export const getQRUrl = (hotelId, table) =>
  `${window.location.origin}/menu/${hotelId}?table=${table.number}&token=${table.qrToken}`;

export const getRoomQRUrl = (hotelId, room) =>
  `${window.location.origin}/room/${hotelId}?room=${room.number}&token=${room.qrToken}`;

// ─── Rooms ──────────────────────────────────────────────
export const getRooms = (hotelId) => {
  const rooms = read(KEYS.rooms, ROOMS);
  return hotelId ? rooms.filter((r) => r.hotelId === hotelId) : rooms;
};

export const getRoomByNumber = (hotelId, roomNo) =>
  getRooms(hotelId).find((r) => String(r.number) === String(roomNo)) || null;

export const saveRoom = (patch, hotelId) => {
  const rooms = read(KEYS.rooms, ROOMS);
  const number = patch.number || rooms.filter((r) => r.hotelId === hotelId).length + 101;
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
  write(KEYS.rooms, [...rooms, room]);
  return room;
};

export const updateRoomStatus = (roomId, status) => {
  const next = read(KEYS.rooms, ROOMS).map((r) => (r.id === roomId ? { ...r, status } : r));
  write(KEYS.rooms, next);
};

// ─── Feedback (paginated — Rule 10) ───────────────────
export const getFeedback = (hotelId, page) => {
  const fb = read(KEYS.feedback, INITIAL_FEEDBACK);
  const list = hotelId ? fb.filter((f) => f.hotelId === hotelId) : fb;
  return page ? paginate(list, page) : list;
};

export const addFeedback = (feedback) => {
  const created = { ...feedback, id: "fb" + Date.now(), createdAt: Date.now() };
  write(KEYS.feedback, [created, ...read(KEYS.feedback, INITIAL_FEEDBACK)]);
  return created;
};

export const getHotelRating = (hotelId) => {
  const fb = getFeedback(hotelId);
  if (!fb.length) return 0;
  return (fb.reduce((s, f) => s + (f.overall || f.rating), 0) / fb.length).toFixed(1);
};

// ─── Daily analytics (Rule 5) ─────────────────────────
export const getDailyAnalytics = (hotelId, date) => {
  const all = read(KEYS.dailyAnalytics, {});
  const d = date || new Date().toISOString().slice(0, 10);
  return all[`${hotelId}_${d}`] || null;
};

export const upsertDailyAnalytics = (hotelId, patch) => {
  const all = read(KEYS.dailyAnalytics, {});
  const d = new Date().toISOString().slice(0, 10);
  const key = `${hotelId}_${d}`;
  all[key] = { hotelId, date: d, ...all[key], ...patch };
  write(KEYS.dailyAnalytics, all);
  return all[key];
};

// ─── Sessions (Still Hungry) ────────────────────────────
export const getTableSession = (hotelId, tableNo) => {
  const sessions = read(KEYS.sessions, {});
  return sessions[`${hotelId}_${tableNo}`] || null;
};

export const setTableSession = (hotelId, tableNo, session) => {
  const sessions = read(KEYS.sessions, {});
  sessions[`${hotelId}_${tableNo}`] = session;
  write(KEYS.sessions, sessions);
};

export const clearTableSession = (hotelId, tableNo) => {
  const sessions = read(KEYS.sessions, {});
  delete sessions[`${hotelId}_${tableNo}`];
  write(KEYS.sessions, sessions);
};

// ─── Registration (local — Firebase-ready via api layer) ─
export const getRegisteredUsers = () => read(KEYS.users, []);

export const getRegisteredUser = (email) =>
  getRegisteredUsers().find((u) => u.email === email.trim().toLowerCase());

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

  write(KEYS.hotels, [...getAllHotels(), hotel]);

  const tables = read(KEYS.tables, ALL_INITIAL_TABLES);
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
  write(KEYS.tables, [...tables, ...newTables]);

  if (hotel.rooms > 0) {
    const existingRooms = read(KEYS.rooms, ROOMS);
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
    write(KEYS.rooms, [...existingRooms, ...newRooms]);
  }

  return hotel;
};

export const registerOwner = ({ email, password, name, hotelId }) => {
  const normalized = email.trim().toLowerCase();
  const users = getRegisteredUsers();
  if (users.some((u) => u.email === normalized)) {
    return { ok: false, error: "Email already registered" };
  }
  const user = {
    uid: `own-${Date.now()}`,
    email: normalized,
    password,
    role: "owner",
    name,
    hotelId,
  };
  write(KEYS.users, [...users, user]);
  return { ok: true, user };
};

export const joinHotelAsStaff = ({ email, password, name, hotelId, role }) => {
  const hotel = getHotel(hotelId);
  if (!hotel) return { ok: false, error: "Invalid Hotel ID. Check with your owner." };

  const normalized = email.trim().toLowerCase();
  if (getRegisteredUsers().some((u) => u.email === normalized)) {
    return { ok: false, error: "Email already registered" };
  }

  const staffRole =
    role === "kitchen_staff" ? "kitchen" : role === "manager" ? "manager" : "waiter";

  const staffId = `stf-${Date.now()}`;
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

  const user = {
    uid: staffId,
    email: normalized,
    password,
    role,
    name,
    hotelId,
  };

  write(KEYS.staff, [...read(KEYS.staff, INITIAL_STAFF), staffMember]);
  write(KEYS.users, [...getRegisteredUsers(), user]);
  return { ok: true, user };
};

export const resetDemoData = () => {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  write(KEYS.hotels, ALL_HOTELS);
  write(KEYS.items, MENU_ITEMS);
  write(KEYS.orders, INITIAL_ORDERS);
  write(KEYS.staff, INITIAL_STAFF);
  write(KEYS.feedback, INITIAL_FEEDBACK);
  write(KEYS.rooms, ROOMS);
  write(KEYS.tables, ALL_INITIAL_TABLES);
  write(KEYS.sessions, {});
  write(KEYS.menuCache, {});
  write(KEYS.serviceRequests, []);
  write(KEYS.attendance, {});
  write(KEYS.dailyAnalytics, {});
  write(KEYS.users, []);
};

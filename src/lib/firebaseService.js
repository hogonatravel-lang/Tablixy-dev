/**
 * Firebase-ready API layer — delegates to store (local or Firestore).
 */
import * as store from "../data/store";
import { useFirebase } from "../config/env";

export const api = {
  mode: useFirebase() ? "firebase" : "local",
  hotels: {
    list: () => store.getAllHotels(),
    get: (id) => store.getHotel(id),
    register: (data) => store.registerHotel(data),
    update: (id, patch) => store.updateHotel(id, patch),
    verify: (id, approved) => store.verifyHotel(id, approved),
  },
  menu: {
    list: (hotelId) => store.getMenuForCustomer(hotelId),
    all: () => store.getItems(true),
    save: (item, hotelId) => store.saveItem(item, hotelId),
  },
  orders: {
    list: (hotelId, page) => store.getOrdersPaginated(hotelId, page),
    get: (id) => store.getOrderById(id),
    create: (order) => store.addOrder(order),
    update: (id, patch) => store.updateOrder(id, patch),
  },
  users: {
    registerOwner: (data) => store.registerOwner(data),
    joinStaff: (data) => store.joinHotelAsStaff(data),
    getRegistered: (email) => store.getRegisteredUser(email),
  },
  tables: {
    list: (hotelId) => store.getTables(hotelId),
    save: (table, hotelId) => store.saveTable(table, hotelId),
  },
  rooms: {
    list: (hotelId) => store.getRooms(hotelId),
    save: (room, hotelId) => store.saveRoom(room, hotelId),
  },
  serviceRequests: {
    list: (hotelId, pending) => store.getServiceRequests(hotelId, pending),
    create: (req) => store.addServiceRequest(req),
    resolve: (id) => store.resolveServiceRequest(id),
  },
  init: () => store.initDataStore(),
};

export default api;

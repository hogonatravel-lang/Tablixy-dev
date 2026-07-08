import { useFirebase } from "../config/env";
import * as local from "./localStore";
import * as firestore from "./firestoreStore";

const backend = () => (useFirebase() ? firestore : local);

export const initDataStore = async () => {
  if (useFirebase()) {
    await firestore.initFirestoreStore();
  }
};

export const subscribeRealtime = (...args) => backend().subscribeRealtime(...args);
export const subscribeData = (...args) => backend().subscribeData(...args);
export const getAllHotels = (...args) => backend().getAllHotels(...args);
export const getHotel = (...args) => backend().getHotel(...args);
export const getPublicHotel = (...args) => backend().getPublicHotel(...args);
export const updateHotel = (...args) => backend().updateHotel(...args);
export const updateHotelTheme = (...args) => backend().updateHotelTheme(...args);
export const verifyHotel = (...args) => backend().verifyHotel(...args);
export const isHotelVerified = (...args) => backend().isHotelVerified(...args);
export const getItems = (...args) => backend().getItems(...args);
export const getMenuForCustomer = (...args) => backend().getMenuForCustomer(...args);
export const saveItem = (...args) => backend().saveItem(...args);
export const toggleItemAvailability = (...args) => backend().toggleItemAvailability(...args);
export const softDeleteItem = (...args) => backend().softDeleteItem(...args);
export const deleteItem = (...args) => backend().deleteItem(...args);
export const getOrders = (...args) => backend().getOrders(...args);
export const getOrdersPaginated = (...args) => backend().getOrdersPaginated(...args);
export const getOrderById = (...args) => backend().getOrderById(...args);
export const getActiveTableOrder = (...args) => backend().getActiveTableOrder(...args);
export const getActiveRoomOrder = (...args) => backend().getActiveRoomOrder(...args);
export const addOrder = (...args) => backend().addOrder(...args);
export const appendToOrder = (...args) => backend().appendToOrder(...args);
export const updateOrder = (...args) => backend().updateOrder(...args);
export const getServiceRequests = (...args) => backend().getServiceRequests(...args);
export const addServiceRequest = (...args) => backend().addServiceRequest(...args);
export const resolveServiceRequest = (...args) => backend().resolveServiceRequest(...args);
export const getStaff = (...args) => backend().getStaff(...args);
export const toggleStaffVerified = (...args) => backend().toggleStaffVerified(...args);
export const softDeleteStaff = (...args) => backend().softDeleteStaff(...args);
export const staffCheckIn = (...args) => backend().staffCheckIn(...args);
export const staffCheckOut = (...args) => backend().staffCheckOut(...args);
export const getAttendance = (...args) => backend().getAttendance(...args);
export const getMonthlyAttendance = (...args) => backend().getMonthlyAttendance(...args);
export const getTables = (...args) => backend().getTables(...args);
export const saveTable = (...args) => backend().saveTable(...args);
export const softDeleteTable = (...args) => backend().softDeleteTable(...args);
export const getQRUrl = (...args) => backend().getQRUrl(...args);
export const getRoomQRUrl = (...args) => backend().getRoomQRUrl(...args);
export const getRooms = (...args) => backend().getRooms(...args);
export const getRoomByNumber = (...args) => backend().getRoomByNumber(...args);
export const saveRoom = (...args) => backend().saveRoom(...args);
export const updateRoomStatus = (...args) => backend().updateRoomStatus(...args);
export const getFeedback = (...args) => backend().getFeedback(...args);
export const addFeedback = (...args) => backend().addFeedback(...args);
export const getHotelRating = (...args) => backend().getHotelRating(...args);
export const getDailyAnalytics = (...args) => backend().getDailyAnalytics(...args);
export const upsertDailyAnalytics = (...args) => backend().upsertDailyAnalytics(...args);
export const getTableSession = (...args) => backend().getTableSession(...args);
export const setTableSession = (...args) => backend().setTableSession(...args);
export const clearTableSession = (...args) => backend().clearTableSession(...args);
export const getRegisteredUsers = (...args) => backend().getRegisteredUsers(...args);
export const getRegisteredUser = (...args) => backend().getRegisteredUser(...args);
export const registerHotel = (...args) => backend().registerHotel(...args);
export const registerOwner = (...args) => backend().registerOwner(...args);
export const joinHotelAsStaff = (...args) => backend().joinHotelAsStaff(...args);
export const resetDemoData = (...args) => backend().resetDemoData(...args);
export const saveRegisteredUser = (...args) =>
  backend().saveRegisteredUser?.(...args);

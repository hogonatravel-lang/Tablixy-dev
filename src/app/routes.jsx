import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "../landing/LandingPage";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../auth/AuthContext";
import MenuEntry from "../menu/MenuEntry";
import RoomEntry from "../menu/RoomEntry";
import OrderPage from "../menu/OrderPage";
import InvoicePage from "../menu/InvoicePage";
import AdminDashboard from "../admin/AdminDashboard";
import OwnerDashboard from "../owner/OwnerDashboard";
import ManagerDashboard from "../manager/ManagerDashboard";
import ServiceDashboard from "../service/ServiceDashboard";
import KitchenDashboard from "../kitchen/KitchenDashboard";
import DemoHub from "../pages/DemoHub";
import OrderStatusPage from "../menu/OrderStatusPage";
import HotelPublicPage from "../public/HotelPublicPage";

import { getRoleRedirect } from "../config/roles";

const AppRoutes = () => {
  const { profile, loading } = useAuth();
  if (loading) return null;

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/demo" element={<DemoHub />} />
      <Route path="/hotel/:hotelId" element={<HotelPublicPage />} />

      {/* Guest QR flow — mobile only, no login */}
      <Route path="/room/:hotelId" element={<RoomEntry />} />
      <Route path="/menu/:hotelId" element={<MenuEntry />} />
      <Route path="/order/:hotelId" element={<OrderPage />} />
      <Route path="/order-status/:hotelId/:orderId" element={<OrderStatusPage />} />
      <Route path="/invoice/:hotelId/:orderId" element={<InvoicePage />} />

      <Route path="/admin/*" element={<ProtectedRoute role="super_admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/owner/*" element={<ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>} />
      <Route path="/manager/*" element={<ProtectedRoute role="manager"><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/service/*" element={<ProtectedRoute role="service_staff"><ServiceDashboard /></ProtectedRoute>} />
      <Route path="/kitchen/*" element={<ProtectedRoute role="kitchen_staff"><KitchenDashboard /></ProtectedRoute>} />

      {/* Legacy redirects */}
      <Route path="/dashboard/*" element={<Navigate to="/manager" replace />} />
      <Route path="/staff/*" element={<Navigate to="/service" replace />} />

      <Route
        path="/redirect"
        element={
          <ProtectedRoute>
            <Navigate to={getRoleRedirect(profile?.role, profile?.hotelId)} replace />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;

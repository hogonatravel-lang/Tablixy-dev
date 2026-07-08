import { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { getHotel } from "../data/store";
import { HOTEL } from "../data/dummyData";
import Sidebar from "./layout/Sidebar";
import Topbar from "./layout/Topbar";
import Overview from "./pages/Overview";
import Items from "./pages/Items";
import Staff from "./pages/Staff";
import QRCodes from "./pages/QRCodes";
import Orders from "./pages/Orders";
import Settings from "./pages/Settings";

const DashboardHome = () => {
  const { profile } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    setHotel(getHotel() || HOTEL);
  }, []);

  if (!hotel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1a10] text-white/60">
        Loading hotel…
      </div>
    );
  }

  return (
    <div className="dashboard flex min-h-screen bg-[#0b1a10] text-white">
      <Sidebar
        profile={profile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <div className="flex-1 overflow-auto p-4 pb-24 md:pb-4">
        <Topbar profile={profile} hotel={hotel} />
        <div className="mt-4">
          {activeTab === "overview" && (
            <Overview hotel={hotel} profile={profile} />
          )}
          {activeTab === "items" && profile?.role === "manager" && (
            <Items hotelId={hotel.hotelId} />
          )}
          {activeTab === "staff" && profile?.role === "manager" && (
            <Staff hotelId={hotel.hotelId} />
          )}
          {activeTab === "qr" && profile?.role === "manager" && (
            <QRCodes hotel={hotel} />
          )}
          {activeTab === "orders" && (
            <Orders hotelId={hotel.hotelId} profile={profile} />
          )}
          {activeTab === "settings" && profile?.role === "manager" && (
            <Settings hotelId={hotel.hotelId} />
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;

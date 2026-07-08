import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Building,
  BedDouble,
  Table2,
  Utensils,
  Users,
  ClipboardList,
  Star,
  BarChart3,
  Settings,
  QrCode,
} from "lucide-react";
import DashboardShell from "../components/DashboardShell";
import DashboardTopbar from "../components/DashboardTopbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../auth/AuthContext";
import {
  getHotel,
  getOrders,
  getStaff,
  getFeedback,
  getItems,
} from "../data/store";
import { OWNER_STATS } from "../data/dummyData";
import DailySummary from "../components/DailySummary";
import UnverifiedBanner from "../components/UnverifiedBanner";
import Items from "../dashboard/pages/Items";
import Staff from "../dashboard/pages/Staff";
import Orders from "../dashboard/pages/Orders";
import TableManagement from "../dashboard/pages/TableManagement";
import ThemeSettings from "../dashboard/pages/ThemeSettings";
import AttendancePanel from "../dashboard/pages/AttendancePanel";
import RoomManagement from "../dashboard/pages/RoomManagement";
import SettingsPage from "../dashboard/pages/Settings";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "profile", label: "Hotel Profile", icon: Building },
  { key: "rooms", label: "Rooms & QR", icon: BedDouble },
  { key: "tables", label: "Tables & QR", icon: Table2 },
  { key: "menu", label: "Menu", icon: Utensils },
  { key: "staff", label: "Staff", icon: Users },
  { key: "orders", label: "Orders", icon: ClipboardList },
  { key: "feedback", label: "Feedback", icon: Star },
  { key: "reports", label: "Reports", icon: BarChart3 },
  { key: "theme", label: "Theme", icon: QrCode },
  { key: "attendance", label: "Attendance", icon: Users },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function OwnerDashboard() {
  const { profile } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [hotel, setHotel] = useState(null);
  const [feedback, setFeedback] = useState([]);

  const load = () => {
    const h = getHotel(profile?.hotelId);
    setHotel(h);
    setFeedback(getFeedback(profile?.hotelId));
  };

  useEffect(() => {
    load();
  }, [profile?.hotelId]);

  if (!hotel) return null;

  return (
    <DashboardShell
      nav={NAV}
      activeTab={tab}
      onTabChange={setTab}
      topbar={<DashboardTopbar hotel={hotel} profile={profile} />}
    >
      <UnverifiedBanner hotel={hotel} />
      {tab === "dashboard" && (
        <div>
          <h2 className="mb-1 text-2xl font-bold">Business Overview</h2>
          <p className="mb-6 text-sm text-white/45">Owner dashboard — full access</p>
          <DailySummary />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Today's Sales" value={`₹${OWNER_STATS.todaySales.toLocaleString()}`} />
            <StatCard label="Weekly Sales" value={`₹${OWNER_STATS.weeklySales.toLocaleString()}`} />
            <StatCard label="Monthly Sales" value={`₹${OWNER_STATS.monthlySales.toLocaleString()}`} />
            <StatCard label="Total Orders" value={OWNER_STATS.totalOrders} />
            <StatCard label="Active Tables" value={`${OWNER_STATS.activeTables}/${hotel.tables}`} />
            <StatCard label="Occupied Rooms" value={OWNER_STATS.occupiedRooms} />
            <StatCard label="Vacant Rooms" value={OWNER_STATS.vacantRooms} />
            <StatCard label="Avg Rating" value={`${OWNER_STATS.avgRating} ⭐`} />
            <StatCard label="Pending Orders" value={OWNER_STATS.pendingOrders} />
            <StatCard label="Paid Orders" value={OWNER_STATS.paidOrders} />
            <StatCard label="Unpaid Orders" value={OWNER_STATS.unpaidOrders} />
            <StatCard label="Staff Count" value={getStaff(hotel.hotelId).length} />
          </div>
        </div>
      )}

      {tab === "profile" && (
        <div className="max-w-2xl">
          <h2 className="mb-4 text-2xl font-bold">Hotel Profile</h2>
          <div className="space-y-4 rounded-2xl border border-white/5 bg-[#05100a] p-5">
            <div className="flex items-center gap-4">
              <img src={hotel.logo} alt="" className="h-20 w-20 rounded-2xl object-cover" />
              <div>
                <div className="text-xl font-bold">{hotel.hotelName}</div>
                <StatusBadge status={hotel.verificationStatus} />
              </div>
            </div>
            {[
              ["Address", hotel.address],
              ["Phone", hotel.phone],
              ["Email", hotel.email],
              ["GST", hotel.gst],
              ["UPI", hotel.upi],
              ["Bank", `${hotel.bankDetails?.name} · ${hotel.bankDetails?.ifsc}`],
              ["Type", hotel.hotelType?.replace(/_/g, " ")],
              ["Plan", hotel.subscriptionPlan],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-white/5 py-2 text-sm">
                <span className="text-white/45">{k}</span>
                <span className="text-right font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "rooms" && <RoomManagement hotel={hotel} />}

      {tab === "tables" && <TableManagement hotel={hotel} />}
      {tab === "menu" && <Items hotelId={hotel.hotelId} />}
      {tab === "staff" && <Staff hotelId={hotel.hotelId} />}
      {tab === "orders" && <Orders hotelId={hotel.hotelId} />}
      {tab === "theme" && <ThemeSettings hotel={hotel} onUpdate={load} />}
      {tab === "attendance" && <AttendancePanel hotelId={hotel.hotelId} />}
      {tab === "settings" && <SettingsPage />}

      {tab === "feedback" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Customer Feedback</h2>
          <div className="space-y-3">
            {feedback.map((f) => (
              <div key={f.id} className="rounded-2xl border border-white/5 bg-[#05100a] p-4">
                <div className="mb-2 flex justify-between">
                  <span>Table {f.tableNo}</span>
                  <span className="text-[#00ff66]">{"⭐".repeat(f.rating)}</span>
                </div>
                <p className="text-sm text-white/70">{f.comment}</p>
                <div className="mt-2 flex gap-3 text-xs text-white/40">
                  <span>Food {f.foodQuality}/5</span>
                  <span>Service {f.service}/5</span>
                  <span>Clean {f.cleanliness}/5</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "reports" && (
        <div className="rounded-2xl border border-white/5 bg-[#05100a] p-8 text-center">
          <BarChart3 className="mx-auto mb-3 text-[#00ff66]" size={32} />
          <p className="font-semibold">Sales & Order Reports</p>
          <p className="mt-2 text-sm text-white/45">
            {getOrders(hotel.hotelId).length} orders · {getItems().length} menu items
          </p>
        </div>
      )}
    </DashboardShell>
  );
}

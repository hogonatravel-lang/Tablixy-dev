import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Table2,
  Utensils,
  Users,
  ClipboardList,
  Clock,
  BedDouble,
} from "lucide-react";
import DashboardShell from "../components/DashboardShell";
import DashboardTopbar from "../components/DashboardTopbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../auth/AuthContext";
import { getHotel, getStaff, subscribeData } from "../data/store";
import { MANAGER_STATS } from "../data/dummyData";
import Items from "../dashboard/pages/Items";
import Staff from "../dashboard/pages/Staff";
import Orders from "../dashboard/pages/Orders";
import TableManagement from "../dashboard/pages/TableManagement";
import AttendancePanel from "../dashboard/pages/AttendancePanel";
import RoomManagement from "../dashboard/pages/RoomManagement";
import UnverifiedBanner from "../components/UnverifiedBanner";

const BASE_NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "tables", label: "Tables & QR", icon: Table2 },
  { key: "menu", label: "Menu", icon: Utensils },
  { key: "staff", label: "Staff", icon: Users },
  { key: "attendance", label: "Attendance", icon: Clock },
  { key: "orders", label: "Orders", icon: ClipboardList },
];

export default function ManagerDashboard() {
  const { profile } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [hotel, setHotel] = useState(null);

  const load = () => setHotel(getHotel(profile?.hotelId));
  useEffect(() => {
    load();
    return subscribeData(load);
  }, [profile?.hotelId]);

  if (!hotel) return null;

  const nav = [
    BASE_NAV[0],
    BASE_NAV[1],
    ...(hotel.rooms > 0 ? [{ key: "rooms", label: "Rooms & QR", icon: BedDouble }] : []),
    ...BASE_NAV.slice(2),
  ];

  return (
    <DashboardShell
      nav={nav}
      activeTab={tab}
      onTabChange={setTab}
      topbar={<DashboardTopbar hotel={hotel} profile={profile} />}
    >
      <UnverifiedBanner hotel={hotel} />
      {tab === "dashboard" && (
        <div>
          <h2 className="mb-1 text-2xl font-bold">Manager Dashboard</h2>
          <p className="mb-6 text-sm text-white/45">Daily operations — no revenue or bank access</p>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Today's Orders" value={MANAGER_STATS.todayOrders} />
            <StatCard label="Active Tables" value={`${MANAGER_STATS.activeTables}/${hotel.tables}`} />
            <StatCard label="Pending Orders" value={MANAGER_STATS.pendingOrders} />
            <StatCard label="Staff Present" value={MANAGER_STATS.staffPresent} />
            <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
              <div className="mb-2 text-xs font-semibold uppercase text-white/40">Verification</div>
              <StatusBadge status={MANAGER_STATS.verificationStatus} />
            </div>
            <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
              <div className="mb-2 text-xs font-semibold uppercase text-white/40">Subscription</div>
              <StatusBadge status={MANAGER_STATS.subscriptionStatus} />
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200/80">
            Managers cannot view revenue analytics, bank details, or change hotel ownership.
          </div>
        </div>
      )}

      {tab === "tables" && <TableManagement hotel={hotel} />}
      {tab === "rooms" && <RoomManagement hotel={hotel} />}
      {tab === "menu" && <Items />}
      {tab === "staff" && <Staff hotelId={hotel.hotelId} />}
      {tab === "orders" && <Orders hotelId={hotel.hotelId} />}

      {tab === "attendance" && <AttendancePanel hotelId={hotel.hotelId} />}
    </DashboardShell>
  );
}

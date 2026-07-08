import { useState, useEffect } from "react";
import {
  Building2,
  ShieldCheck,
  CreditCard,
  Users,
  Headphones,
  BarChart3,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import DashboardShell from "../components/DashboardShell";
import DashboardTopbar from "../components/DashboardTopbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../auth/AuthContext";
import {
  getAllHotels,
  verifyHotel,
  subscribeData,
} from "../data/store";
import {
  PLATFORM_STATS,
  SUPPORT_TICKETS,
} from "../data/dummyData";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "hotels", label: "Hotels", icon: Building2 },
  { key: "verification", label: "Verification", icon: ShieldCheck },
  { key: "subscriptions", label: "Subscriptions", icon: CreditCard },
  { key: "users", label: "Users", icon: Users },
  { key: "support", label: "Support", icon: Headphones },
  { key: "reports", label: "Reports", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [hotels, setHotels] = useState([]);

  const load = () => setHotels(getAllHotels());
  useEffect(() => {
    load();
    return subscribeData(load);
  }, []);

  const pending = hotels.filter((h) => h.verificationStatus === "UNVERIFIED");

  return (
    <DashboardShell
      nav={NAV}
      activeTab={tab}
      onTabChange={setTab}
      topbar={
        <DashboardTopbar
          title="Super Admin"
          profile={profile}
          showHotel={false}
        />
      }
    >
      {tab === "dashboard" && (
        <div>
          <h2 className="mb-1 text-2xl font-bold">Platform Overview</h2>
          <p className="mb-6 text-sm text-white/45">Tablixy cloud control center</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Hotels" value={PLATFORM_STATS.totalHotels} />
            <StatCard label="Active Hotels" value={PLATFORM_STATS.activeHotels} hint="Live & verified" />
            <StatCard label="Pending Verification" value={pending.length} hint="Needs review" />
            <StatCard label="Total Orders" value={PLATFORM_STATS.totalOrders.toLocaleString()} />
            <StatCard label="Total Revenue" value={`₹${(PLATFORM_STATS.totalRevenue / 100000).toFixed(1)}L`} />
            <StatCard label="Total Users" value={PLATFORM_STATS.totalUsers.toLocaleString()} />
            <StatCard label="Total Staff" value={PLATFORM_STATS.totalStaff} />
            <StatCard label="Subscription Revenue" value={`₹${(PLATFORM_STATS.subscriptionRevenue / 1000).toFixed(0)}K`} />
          </div>
        </div>
      )}

      {tab === "hotels" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Hotel Management</h2>
          <div className="space-y-3">
            {hotels.map((h) => (
              <div key={h.hotelId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-[#05100a] p-4">
                <div className="flex items-center gap-3">
                  <img src={h.logo} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <div className="font-semibold">{h.hotelName}</div>
                    <div className="text-xs text-white/40">{h.hotelId} · {h.ownerName}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <StatusBadge status={h.verificationStatus} />
                  <StatusBadge status={h.subscriptionStatus} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "verification" && (
        <div>
          <h2 className="mb-1 text-2xl font-bold">Verification Center</h2>
          <p className="mb-6 text-sm text-white/45">Approve within 1 working day</p>
          {pending.length === 0 ? (
            <p className="text-white/50">No pending verifications</p>
          ) : (
            <div className="space-y-4">
              {pending.map((h) => (
                <div key={h.hotelId} className="rounded-2xl border border-amber-500/20 bg-[#05100a] p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <img src={h.logo} alt="" className="h-14 w-14 rounded-xl object-cover" />
                    <div>
                      <div className="text-lg font-semibold">{h.hotelName}</div>
                      <div className="text-sm text-white/45">{h.address}</div>
                      <div className="mt-1 text-xs text-white/35">GST: {h.gst} · {h.email}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => verifyHotel(h.hotelId, true)}
                      className="rounded-xl bg-[#00ff66] px-4 py-2 text-sm font-bold text-black"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => verifyHotel(h.hotelId, false)}
                      className="rounded-xl border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-400"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "subscriptions" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Subscription Management</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {["Starter", "Pro", "Enterprise"].map((plan) => (
              <div key={plan} className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
                <div className="mb-2 text-lg font-bold">{plan}</div>
                <div className="text-2xl text-[#00ff66]">
                  {plan === "Starter" ? "₹999" : plan === "Pro" ? "₹2,499" : "₹4,999"}
                  <span className="text-sm text-white/40">/mo</span>
                </div>
                <p className="mt-2 text-sm text-white/45">
                  {plan === "Starter" && "Up to 10 tables"}
                  {plan === "Pro" && "Unlimited tables + rooms"}
                  {plan === "Enterprise" && "Multi-property + analytics"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">User Management</h2>
          <p className="text-white/50">Platform-wide user directory — demo mode shows aggregate counts only.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <StatCard label="Owners" value="48" />
            <StatCard label="Managers" value="62" />
            <StatCard label="Staff" value={PLATFORM_STATS.totalStaff} />
          </div>
        </div>
      )}

      {tab === "support" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Support Tickets</h2>
          <div className="space-y-3">
            {SUPPORT_TICKETS.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/5 bg-[#05100a] p-4">
                <div>
                  <div className="font-medium">{t.subject}</div>
                  <div className="text-xs text-white/40">{t.id} · {t.hotel}</div>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-white/10 px-2 py-1 text-xs capitalize">{t.status}</span>
                  <span className="rounded-full bg-red-500/20 px-2 py-1 text-xs text-red-300">{t.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(tab === "reports" || tab === "settings") && (
        <div className="rounded-2xl border border-white/5 bg-[#05100a] p-8 text-center text-white/50">
          <BarChart3 className="mx-auto mb-3 text-[#00ff66]" size={32} />
          <p className="font-medium text-white">{tab === "reports" ? "Reports" : "Settings"}</p>
          <p className="mt-1 text-sm">Available in full Firebase deployment</p>
        </div>
      )}
    </DashboardShell>
  );
}

import { useState, useEffect } from "react";
import { Table2, ClipboardList, Bell, CheckCircle } from "lucide-react";
import DashboardShell from "../components/DashboardShell";
import DashboardTopbar from "../components/DashboardTopbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../auth/AuthContext";
import {
  getHotel,
  getOrders,
  getTables,
  updateOrder,
  getServiceRequests,
  resolveServiceRequest,
  subscribeRealtime,
} from "../data/store";
import { getServiceTypeLabel } from "../data/dummyData";

const NAV = [
  { key: "floor", label: "Floor View", icon: Table2 },
  { key: "orders", label: "Orders", icon: ClipboardList },
  { key: "calls", label: "Service Calls", icon: Bell },
];

const NEXT = { placed: "accepted", accepted: "preparing", preparing: "ready", ready: "delivered" };

export default function ServiceDashboard() {
  const { profile } = useAuth();
  const [tab, setTab] = useState("floor");
  const [hotel, setHotel] = useState(null);
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [calls, setCalls] = useState([]);

  const load = () => {
    setHotel(getHotel(profile?.hotelId));
    setOrders(getOrders(profile?.hotelId));
    setTables(getTables(profile?.hotelId));
    setCalls(getServiceRequests(profile?.hotelId, true));
  };

  useEffect(() => {
    load();
    const unsub1 = subscribeRealtime("orders", load);
    const unsub2 = subscribeRealtime("service_requests", load);
    return () => { unsub1(); unsub2(); };
  }, [profile?.hotelId]);

  const callLabel = (type) => getServiceTypeLabel(type);
  const requestLocation = (c) =>
    c.source === "room" || c.roomNo ? `Room ${c.roomNo}` : `Table ${c.tableNo}`;
  const orderLocation = (o) =>
    o.source === "room" || o.roomNo ? `Room ${o.roomNo}` : `Table ${o.tableNo}`;

  if (!hotel) return null;

  return (
    <DashboardShell
      nav={NAV}
      activeTab={tab}
      onTabChange={setTab}
      topbar={<DashboardTopbar hotel={hotel} profile={profile} />}
    >
      {tab === "floor" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Floor View</h2>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Active Tables" value={tables.filter((t) => t.status === "occupied").length} />
            <StatCard label="Vacant" value={tables.filter((t) => t.status === "vacant").length} />
            <StatCard label="New Orders" value={orders.filter((o) => ["placed", "accepted"].includes(o.status)).length} />
            <StatCard label="Service Calls" value={calls.length} />
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {tables.map((t) => (
              <div key={t.id} className={`rounded-2xl border p-4 text-center ${t.status === "occupied" ? "border-[#00ff66]/30 bg-[#00ff66]/10" : "border-white/5 bg-[#05100a]"}`}>
                <div className="text-lg font-bold">T{t.number}</div>
                <div className="text-xs capitalize text-white/45">{t.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Orders</h2>
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-white/5 bg-[#05100a] p-4">
                <div className="mb-2 flex justify-between">
                  <span className="font-semibold">{orderLocation(o)} · {o.orderNumber}</span>
                  <StatusBadge status={o.status} />
                </div>
                <ul className="mb-3 text-sm text-white/70">
                  {o.items?.map((i, idx) => <li key={idx}>{i.qty}× {i.name}</li>)}
                </ul>
                {NEXT[o.status] && (
                  <button onClick={() => { updateOrder(o.id, { status: NEXT[o.status] }); load(); }} className="flex items-center gap-1 rounded-xl bg-[#00ff66] px-3 py-2 text-sm font-semibold text-black">
                    <CheckCircle size={14} /> Advance
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "calls" && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Service Requests</h2>
          <p className="mb-4 text-sm text-white/45">Realtime from guest tables & rooms</p>
          {calls.length === 0 ? (
            <p className="text-white/40">No pending requests</p>
          ) : (
            <div className="space-y-3">
              {calls.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div>
                    <div className="font-semibold">{requestLocation(c)} — {callLabel(c.type)}</div>
                    <div className="text-xs text-white/40">{new Date(c.createdAt).toLocaleTimeString()}</div>
                  </div>
                  <button onClick={() => { resolveServiceRequest(c.id); load(); }} className="rounded-xl bg-[#00ff66] px-4 py-2 text-sm font-bold text-black">
                    Done
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

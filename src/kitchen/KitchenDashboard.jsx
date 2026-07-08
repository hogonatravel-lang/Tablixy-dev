import { useState, useEffect } from "react";
import { CookingPot, Maximize2, Minimize2 } from "lucide-react";
import DashboardTopbar from "../components/DashboardTopbar";
import { useAuth } from "../auth/AuthContext";
import { getHotel, getOrders, updateOrder, subscribeRealtime } from "../data/store";

/** Kitchen: New → Preparing → Ready only */
const KITCHEN_FLOW = { placed: "preparing", accepted: "preparing", preparing: "ready" };

const label = (s) => (["placed", "accepted"].includes(s) ? "New Order" : s);

export default function KitchenDashboard() {
  const { profile } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [orders, setOrders] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);

  const load = () => {
    setHotel(getHotel(profile?.hotelId));
    setOrders(
      getOrders(profile?.hotelId).filter((o) =>
        ["placed", "accepted", "preparing", "ready"].includes(o.status)
      )
    );
  };

  useEffect(() => {
    load();
    return subscribeRealtime("orders", load);
  }, [profile?.hotelId]);

  const advance = (id, status) => {
    const next = KITCHEN_FLOW[status];
    if (next) updateOrder(id, { status: next });
    load();
  };

  if (!hotel) return null;

  return (
    <div className={`min-h-screen bg-[#0b1a10] p-4 text-white ${fullscreen ? "fixed inset-0 z-[100] overflow-auto" : ""}`}>
      <DashboardTopbar hotel={hotel} profile={profile} />

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CookingPot className="text-[#00ff66]" size={24} />
          <h1 className="text-2xl font-bold">Kitchen Display</h1>
        </div>
        <button
          onClick={() => setFullscreen((f) => !f)}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
        >
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {fullscreen ? "Exit" : "Fullscreen"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {orders.map((o) => (
          <div
            key={o.id}
            className={`rounded-2xl border p-5 ${
              o.status === "ready" ? "border-[#00ff66]/40 bg-[#00ff66]/5" : "border-white/5 bg-[#05100a]"
            }`}
          >
            <div className="mb-3">
              <div className={`font-bold ${fullscreen ? "text-4xl" : "text-xl"}`}>
                {o.source === "room" || o.roomNo ? `Room ${o.roomNo}` : `Table ${o.tableNo}`}
              </div>
              <div className="text-xs capitalize text-white/40">{label(o.status)}</div>
            </div>
            <ul className="mb-3 space-y-1 text-sm">
              {o.items?.map((i, idx) => (
                <li key={idx}>{i.qty}× {i.name}</li>
              ))}
            </ul>
            {o.notes && (
              <p className="mb-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Note: {o.notes}
              </p>
            )}
            {KITCHEN_FLOW[o.status] && (
              <button
                onClick={() => advance(o.id, o.status)}
                className="w-full rounded-xl bg-[#00ff66] py-3 text-sm font-bold text-black"
              >
                → {KITCHEN_FLOW[o.status] === "preparing" ? "Start Preparing" : "Mark Ready"}
              </button>
            )}
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <p className="py-16 text-center text-white/40">No orders in queue</p>
      )}
    </div>
  );
}

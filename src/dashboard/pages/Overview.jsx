import {
  IndianRupee,
  Table2,
  ClipboardList,
  TrendingUp,
  Clock,
} from "lucide-react";
import { OVERVIEW_STATS } from "../../data/dummyData";
import { getOrders } from "../../data/store";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Overview = ({ hotel }) => {
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setRecent(getOrders(hotel.hotelId).slice(0, 4));
  }, [hotel.hotelId]);

  const occupied = hotel.occupiedTables?.length || OVERVIEW_STATS.activeTables;
  const vacancies = hotel.tables - occupied;

  const cards = [
    {
      label: "Today Revenue",
      value: `₹${OVERVIEW_STATS.todayRevenue.toLocaleString("en-IN")}`,
      hint: "+18% vs yesterday",
      icon: IndianRupee,
    },
    {
      label: "Active Tables",
      value: `${occupied}/${hotel.tables}`,
      hint: `${vacancies} vacant`,
      icon: Table2,
    },
    {
      label: "Orders Today",
      value: OVERVIEW_STATS.ordersToday,
      hint: `Avg ₹${OVERVIEW_STATS.avgOrderValue}`,
      icon: ClipboardList,
    },
    {
      label: "Peak Hours",
      value: OVERVIEW_STATS.peakHour,
      hint: "Live floor",
      icon: Clock,
    },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Overview</h2>
          <p className="mt-1 text-sm text-white/45">
            Live snapshot for {hotel.hotelName}
          </p>
        </div>
        <Link
          to={`/menu/${hotel.hotelId}?table=1`}
          className="rounded-xl border border-[#00ff66]/30 bg-[#00ff66]/10 px-4 py-2 text-sm font-semibold text-[#00ff66] transition hover:bg-[#00ff66]/20"
        >
          Open guest menu →
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-white/5 bg-[#05100a] p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/40">
                  {c.label}
                </span>
                <div className="rounded-lg bg-[#00ff66]/10 p-2 text-[#00ff66]">
                  <Icon size={16} />
                </div>
              </div>
              <div className="text-2xl font-bold">{c.value}</div>
              <div className="mt-1 flex items-center gap-1 text-xs text-[#00ff66]/80">
                <TrendingUp size={12} />
                {c.hint}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
          <h3 className="mb-4 font-semibold">Weekly orders</h3>
          <div className="flex h-36 items-end gap-2">
            {[45, 62, 38, 78, 95, 70, 55].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`w-full rounded-t-md ${
                    i === 4 ? "bg-[#00ff66]" : "bg-white/10"
                  }`}
                  style={{ height: `${h}%` }}
                />
                <span className="text-[10px] text-white/35">
                  {"MTWTFSS"[i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
          <h3 className="mb-4 font-semibold">Recent orders</h3>
          <div className="space-y-3">
            {recent.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between rounded-xl bg-black/25 px-3 py-3"
              >
                <div>
                  <div className="font-medium">Table {o.tableNo}</div>
                  <div className="text-xs text-white/40">
                    {o.items?.length || 0} items · {o.status}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">₹{o.totalAmount}</div>
                  <div
                    className={`text-xs ${
                      o.paymentStatus === "paid"
                        ? "text-[#00ff66]"
                        : "text-amber-400"
                    }`}
                  >
                    {o.paymentStatus || "pending"}
                  </div>
                </div>
              </div>
            ))}
            {recent.length === 0 && (
              <p className="text-sm text-white/40">No orders yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;

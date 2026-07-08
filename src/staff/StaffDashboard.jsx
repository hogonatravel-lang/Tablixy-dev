import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getOrders, updateOrder, getHotel, subscribeData } from "../data/store";
import {
  Clock,
  ClipboardList,
  ChevronDown,
  LogOut,
  ListOrdered,
} from "lucide-react";

const StaffDashboard = () => {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const hotel = getHotel();
  const hotelId = profile?.hotelId || hotel.hotelId;

  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [checkedIn, setCheckedIn] = useState(
    () => localStorage.getItem("tablixy_staff_in") === "1"
  );
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  const load = () => setOrders(getOrders(hotelId));

  useEffect(() => {
    load();
    return subscribeData(load);
  }, [hotelId]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const checkIn = () => {
    localStorage.setItem("tablixy_staff_in", "1");
    setCheckedIn(true);
  };

  const checkOut = () => {
    localStorage.removeItem("tablixy_staff_in");
    setCheckedIn(false);
  };

  const setStatus = (id, status) => {
    updateOrder(id, { status });
    load();
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="min-h-screen bg-[#0b1a10] p-4 text-white">
      <div className="sticky top-0 z-10 mb-4 border-b border-white/10 bg-[#0b1a10] pb-4">
        <div className="flex items-center justify-between">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-2 transition active:scale-95"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00ff66] font-bold text-black">
                {profile?.name?.[0] || "S"}
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">
                  {profile?.name || "Staff"}
                </p>
                <p className="flex items-center gap-1 text-xs text-white/60">
                  <Clock size={12} />
                  {checkedIn ? "On Duty" : "Off Duty"}
                </p>
              </div>
              <ChevronDown
                size={16}
                className={`transition ${showMenu ? "rotate-180" : ""}`}
              />
            </button>

            {showMenu && (
              <div className="absolute mt-3 w-44 overflow-hidden rounded-xl border border-white/10 bg-black/90 shadow-xl backdrop-blur">
                <button className="flex w-full items-center gap-2 px-4 py-3 text-sm transition hover:bg-white/10">
                  <ListOrdered size={16} />
                  Order List
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-400 transition hover:bg-white/10"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-white/40">{hotel?.hotelName}</p>
            <ClipboardList size={22} className="ml-auto mt-1 text-[#00ff66]" />
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <button
          onClick={checkIn}
          disabled={checkedIn}
          className={`rounded-xl py-3 font-semibold transition ${
            checkedIn
              ? "bg-white/10 text-white/40"
              : "bg-[#00ff66] text-black hover:scale-[1.02]"
          }`}
        >
          Check In
        </button>
        <button
          onClick={checkOut}
          disabled={!checkedIn}
          className={`rounded-xl py-3 font-semibold transition ${
            !checkedIn
              ? "bg-white/10 text-white/40"
              : "bg-red-500 hover:scale-[1.02]"
          }`}
        >
          Check Out
        </button>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto">
        {["all", "new", "preparing", "ready"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase transition ${
              filter === f
                ? "bg-[#00ff66] text-black"
                : "bg-white/10 text-white/70"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredOrders.map((o) => (
          <div
            key={o.id}
            className="rounded-2xl border border-white/5 bg-black/40 p-4 transition hover:scale-[1.01]"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">
                Table #{o.tableNo ?? o.tableNumber}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs capitalize">
                {o.status}
              </span>
            </div>

            <ul className="space-y-1 text-sm text-white/80">
              {o.items?.map((i, idx) => (
                <li key={idx}>
                  {i.qty} × {i.name}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex gap-2">
              {o.status === "new" && (
                <button
                  onClick={() => setStatus(o.id, "preparing")}
                  className="flex-1 rounded-xl bg-yellow-400 py-2 text-sm font-semibold text-black"
                >
                  Start Preparing
                </button>
              )}
              {o.status === "preparing" && (
                <button
                  onClick={() => setStatus(o.id, "ready")}
                  className="flex-1 rounded-xl bg-[#00ff66] py-2 text-sm font-semibold text-black"
                >
                  Mark Ready
                </button>
              )}
            </div>
          </div>
        ))}

        {filteredOrders.length === 0 && (
          <p className="py-10 text-center text-white/40">No orders in this filter</p>
        )}
      </div>
    </div>
  );
};

export default StaffDashboard;

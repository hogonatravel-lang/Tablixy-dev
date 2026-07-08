import { useAuth } from "../auth/AuthContext";
import { Hotel, User, Hash, Copy, Check, LogOut } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function DashboardTopbar({ title, hotel, profile, showHotel = true }) {
  const [copied, setCopied] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const copyId = async () => {
    if (!hotel?.hotelId) return;
    await navigator.clipboard.writeText(hotel.hotelId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <header className="sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-[#05100a]/90 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        {showHotel && hotel ? (
          <>
            <img
              src={hotel.logo}
              alt=""
              className="h-10 w-10 rounded-xl object-cover"
            />
            <div>
              <div className="font-semibold">{hotel.hotelName}</div>
              <button
                onClick={copyId}
                className="flex items-center gap-1 text-xs text-white/50 hover:text-[#00ff66]"
              >
                <Hash size={12} />
                {hotel.hotelId}
                {copied ? <Check size={12} className="text-[#00ff66]" /> : <Copy size={12} />}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Hotel className="text-[#00ff66]" size={22} />
            <span className="font-semibold">{title || "Tablixy"}</span>
          </div>
        )}
        {hotel?.verificationStatus && (
          <StatusBadge status={hotel.verificationStatus} />
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-sm text-white/70 sm:flex">
          <User size={16} />
          <span>{profile?.name}</span>
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/");
          }}
          className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white/60 hover:text-white"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  );
}

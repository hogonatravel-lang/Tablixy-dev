import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle, ChevronRight, BedDouble } from "lucide-react";
import {
  isHotelVerified,
  addServiceRequest,
  getServiceRequests,
  subscribeRealtime,
} from "../data/store";
import { ROOM_SERVICE_TYPES, ROOM_SUPPLY_TYPES, getServiceTypeLabel } from "../data/dummyData";
import BottomSheet from "../components/ui/BottomSheet";
import VerifiedBadge from "../components/VerifiedBadge";

export default function RoomServicesPage({ hotel, roomNo, room }) {
  const navigate = useNavigate();
  const hotelId = hotel.hotelId;
  const verified = isHotelVerified(hotelId);
  const primary = hotel.theme?.primary || "#00ff66";

  const [showSupplies, setShowSupplies] = useState(false);
  const [recent, setRecent] = useState([]);
  const [toast, setToast] = useState("");

  const load = () => {
    const all = getServiceRequests(hotelId).filter(
      (r) => r.source === "room" && String(r.roomNo) === String(roomNo)
    );
    setRecent(all.slice(0, 5));
  };

  useEffect(() => {
    load();
    return subscribeRealtime("service_requests", load);
  }, [hotelId, roomNo]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const requestService = (type, note = "") => {
    addServiceRequest({
      hotelId,
      roomNo,
      type,
      note,
      source: "room",
    });
    notify(`${getServiceTypeLabel(type)} requested — staff notified`);
    load();
  };

  const handleService = (svc) => {
    if (svc.action === "menu") {
      navigate(`/menu/${hotelId}?room=${roomNo}`);
      return;
    }
    if (svc.action === "supplies") {
      setShowSupplies(true);
      return;
    }
    requestService(svc.key);
  };

  if (!verified) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#05100a] px-6 text-center text-white">
        <AlertCircle className="mb-4 text-amber-400" size={48} />
        <h1 className="mb-2 text-2xl font-bold">Services Unavailable</h1>
        <p className="max-w-sm text-white/50">
          This hotel is pending verification. Room services will activate once approved by Tablixy admin.
        </p>
        <p className="mt-4 text-sm text-white/35">Room {roomNo}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05100a] pb-8 text-white">
      {toast && (
        <div className="fixed left-4 right-4 top-4 z-50 flex items-center gap-2 rounded-2xl border border-[#00ff66]/30 bg-[#0b1a10] px-4 py-3 text-sm shadow-lg">
          <CheckCircle size={18} className="shrink-0 text-[#00ff66]" />
          {toast}
        </div>
      )}

      <div
        className="px-4 pb-6 pt-8"
        style={{ background: `linear-gradient(180deg, ${primary}18 0%, transparent 100%)` }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <img src={hotel.logo} alt="" className="h-12 w-12 rounded-xl object-cover" />
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
              {hotel.hotelName}
            </p>
            <div className="flex items-center gap-2">
              <BedDouble size={18} style={{ color: primary }} />
              <h1 className="text-xl font-bold">Room {roomNo}</h1>
            </div>
            {room && (
              <p className="text-xs text-white/40">
                {room.type} · Floor {room.floor}
              </p>
            )}
          </div>
          <VerifiedBadge />
        </div>
      </div>

      <div className="mx-auto max-w-lg px-4">
        <p className="mb-4 text-sm text-white/50">
          Tap a service — housekeeping & front desk are notified instantly. No booking needed.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {ROOM_SERVICE_TYPES.map((svc) => (
            <button
              key={svc.key}
              onClick={() => handleService(svc)}
              className="flex flex-col items-start rounded-2xl border border-white/10 bg-[#0b1a10] p-4 text-left transition hover:border-white/25 active:scale-[0.98]"
            >
              <span className="mb-2 text-2xl">{svc.icon}</span>
              <span className="text-sm font-bold leading-tight">{svc.label}</span>
              <span className="mt-1 text-[11px] leading-snug text-white/40">{svc.desc}</span>
              {svc.action === "menu" && (
                <ChevronRight size={14} className="mt-2 text-white/30" />
              )}
            </button>
          ))}
        </div>

        {recent.length > 0 && (
          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-white/60">Your recent requests</h2>
            <div className="space-y-2">
              {recent.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-[#0b1a10] px-4 py-3 text-sm"
                >
                  <span>{getServiceTypeLabel(r.type)}</span>
                  <span
                    className={`text-xs font-semibold capitalize ${
                      r.status === "pending" ? "text-amber-400" : "text-[#00ff66]"
                    }`}
                  >
                    {r.status === "pending" ? "Pending" : "Done"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-white/30">
          Scan this QR from your room — order food, request cleaning, supplies & more.
        </p>
      </div>

      <BottomSheet open={showSupplies} onClose={() => setShowSupplies(false)} title="Need Supplies">
        <p className="mb-4 text-sm text-white/45">Select what you need — we&apos;ll deliver to Room {roomNo}</p>
        <div className="grid grid-cols-2 gap-2">
          {ROOM_SUPPLY_TYPES.map((s) => (
            <button
              key={s.key}
              onClick={() => {
                requestService(s.key);
                setShowSupplies(false);
              }}
              className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-black/30 p-3 text-sm hover:border-white/25"
            >
              <span className="text-xl">{s.icon}</span>
              <span className="text-center text-xs font-semibold">{s.label}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

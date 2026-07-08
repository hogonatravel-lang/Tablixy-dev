import { SERVICE_REQUEST_TYPES } from "../data/dummyData";
import { addServiceRequest } from "../data/store";
import { X } from "lucide-react";

export default function CallServiceModal({ hotelId, tableNo, roomNo, onClose, primaryColor = "#00ff66" }) {
  const isRoom = Boolean(roomNo);
  const request = (type) => {
    addServiceRequest({
      hotelId,
      tableNo: isRoom ? null : tableNo,
      roomNo: isRoom ? roomNo : null,
      type,
      source: isRoom ? "room" : "table",
    });
    onClose(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">
      <div className="w-full max-w-sm rounded-t-3xl border border-white/10 bg-[#05100a] p-6 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{isRoom ? "Room Service" : "Call Service"}</h3>
          <button onClick={() => onClose(false)} className="rounded-full p-2 hover:bg-white/10">
            <X size={18} />
          </button>
        </div>
        <p className="mb-4 text-sm text-white/45">
          {isRoom ? `Room ${roomNo}` : `Table ${tableNo}`} — staff will be notified instantly
        </p>
        <div className="grid grid-cols-2 gap-3">
          {SERVICE_REQUEST_TYPES.map((t) => (
            <button
              key={t.key}
              onClick={() => request(t.key)}
              className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-black/30 p-4 transition hover:border-white/25"
              style={{ ["--hover"]: primaryColor }}
            >
              <span className="text-2xl">{t.icon}</span>
              <span className="text-sm font-semibold">{t.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Plus, Download } from "lucide-react";
import {
  getRooms,
  saveRoom,
  getRoomQRUrl,
  isHotelVerified,
  updateRoomStatus,
} from "../../data/store";
import StatusBadge from "../../components/StatusBadge";

export default function RoomManagement({ hotel }) {
  const [rooms, setRooms] = useState([]);
  const verified = isHotelVerified(hotel.hotelId);

  const load = () => setRooms(getRooms(hotel.hotelId));

  useEffect(() => {
    load();
  }, [hotel.hotelId]);

  const addRoom = () => {
    const nextNum = rooms.length
      ? Math.max(...rooms.map((r) => r.number)) + 1
      : 101;
    saveRoom({ number: nextNum }, hotel.hotelId);
    load();
  };

  const downloadQR = (room) => {
    const canvas = document.getElementById(`room-qr-${room.id}`);
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${hotel.hotelId}-Room-${room.number}.png`;
    a.click();
  };

  if (!hotel.rooms && rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-white/5 bg-[#05100a] p-8 text-center">
        <p className="font-semibold">No rooms configured</p>
        <p className="mt-2 text-sm text-white/45">
          Set room count during hotel registration, or add rooms below.
        </p>
        <button
          onClick={addRoom}
          className="mt-4 rounded-xl bg-[#00ff66] px-4 py-2 font-bold text-black"
        >
          Add First Room
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Room QR Codes</h2>
          <p className="text-sm text-white/45">
            Guests scan to request cleaning, food, supplies & more — not booking
          </p>
        </div>
        <button
          onClick={addRoom}
          className="flex items-center gap-2 rounded-xl bg-[#00ff66] px-4 py-2 font-bold text-black"
        >
          <Plus size={16} /> Add Room
        </button>
      </div>

      {!verified && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Verification Pending — room QR codes blurred until admin approval
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {rooms.map((r) => (
          <div
            key={r.id}
            className="relative rounded-2xl border border-white/5 bg-[#05100a] p-4 text-center"
          >
            <div className={!verified ? "blur-sm" : ""}>
              <QRCodeCanvas
                id={`room-qr-${r.id}`}
                value={getRoomQRUrl(hotel.hotelId, r)}
                size={120}
                className="mx-auto"
              />
              <p className="mt-2 font-semibold">Room {r.number}</p>
              <p className="text-xs text-white/35">
                {r.type} · Floor {r.floor}
              </p>
              <button
                onClick={() =>
                  updateRoomStatus(r.id, r.status === "occupied" ? "vacant" : "occupied")
                }
                className="mt-1"
              >
                <StatusBadge status={r.status === "occupied" ? "preparing" : "ready"} />
              </button>
            </div>
            {!verified && (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-amber-300">
                Inactive
              </div>
            )}
            {verified && (
              <button
                onClick={() => downloadQR(r)}
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#00ff66] px-3 py-1.5 text-sm font-bold text-black"
              >
                <Download size={14} /> Download
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

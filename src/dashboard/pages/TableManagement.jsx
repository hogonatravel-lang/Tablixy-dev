import { useState, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Plus, Download, Trash2 } from "lucide-react";
import {
  getTables,
  saveTable,
  softDeleteTable,
  getQRUrl,
  isHotelVerified,
} from "../../data/store";
import StatusBadge from "../../components/StatusBadge";

export default function TableManagement({ hotel }) {
  const [tables, setTables] = useState([]);
  const verified = isHotelVerified(hotel.hotelId);

  const load = () => setTables(getTables(hotel.hotelId));

  useEffect(() => { load(); }, [hotel.hotelId]);

  const addTable = () => {
    saveTable({ capacity: 4, section: "Indoor", status: "vacant" }, hotel.hotelId);
    load();
  };

  const downloadQR = (table) => {
    const canvas = document.getElementById(`qr-${table.id}`);
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${hotel.hotelId}-Table-${table.number}.png`;
    a.click();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Table Management</h2>
          <p className="text-sm text-white/45">QR generated dynamically from token (Rule 4)</p>
        </div>
        <button onClick={addTable} className="flex items-center gap-2 rounded-xl bg-[#00ff66] px-4 py-2 font-bold text-black">
          <Plus size={16} /> Add Table
        </button>
      </div>

      {!verified && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Verification Pending — QR codes blurred until admin approval
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tables.map((t) => (
          <div key={t.id} className="relative rounded-2xl border border-white/5 bg-[#05100a] p-4 text-center">
            <div className={!verified ? "blur-sm" : ""}>
              <QRCodeCanvas id={`qr-${t.id}`} value={getQRUrl(hotel.hotelId, t)} size={120} className="mx-auto" />
              <p className="mt-2 font-semibold">Table {t.number}</p>
              <p className="text-xs text-white/35">{t.qrToken}</p>
              <StatusBadge status={t.status === "occupied" ? "preparing" : "ready"} />
            </div>
            {!verified && (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-amber-300">
                Inactive
              </div>
            )}
            {verified && (
              <div className="mt-2 flex justify-center gap-2">
                <button onClick={() => downloadQR(t)} className="rounded-lg bg-[#00ff66] p-2 text-black">
                  <Download size={14} />
                </button>
                <button onClick={() => { softDeleteTable(t.id); load(); }} className="rounded-lg bg-red-500/80 p-2">
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

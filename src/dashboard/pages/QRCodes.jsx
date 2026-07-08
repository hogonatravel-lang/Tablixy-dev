import { QRCodeCanvas } from "qrcode.react";
import StatusBadge from "../../components/StatusBadge";
import { isHotelVerified } from "../../data/store";

const QRCodes = ({ hotel }) => {
  if (!hotel?.tables) return <p className="text-white/50">Loading QR codes…</p>;

  const verified = isHotelVerified(hotel.hotelId);
  const tableNumbers = Array.from({ length: hotel.tables }, (_, i) => i + 1);

  const getQRValue = (num) =>
    `${window.location.origin}/menu/${hotel.hotelId}?table=${num}`;

  const downloadQR = (num) => {
    const canvas = document.getElementById(`qr-${num}`);
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${hotel.hotelId}-Table-${num}.png`;
    a.click();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Table QR Codes</h2>
          <p className="text-sm text-white/45">Generate, download & print per table</p>
        </div>
        <StatusBadge status={hotel.verificationStatus} />
      </div>

      {!verified && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Verification Pending — QR codes are blurred and inactive until Super Admin approves your hotel.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tableNumbers.map((num) => (
          <div
            key={num}
            className={`relative rounded-2xl border border-white/5 bg-[#05100a] p-4 text-center ${
              !verified ? "overflow-hidden" : ""
            }`}
          >
            <div className={!verified ? "blur-md select-none" : ""}>
              <QRCodeCanvas id={`qr-${num}`} value={getQRValue(num)} size={140} />
              <p className="mt-2 font-medium">Table {num}</p>
            </div>
            {!verified && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-semibold text-amber-300">
                Inactive
              </div>
            )}
            {verified && (
              <button
                onClick={() => downloadQR(num)}
                className="mt-2 rounded-lg bg-[#00ff66] px-3 py-1.5 text-sm font-bold text-black"
              >
                Download
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default QRCodes;

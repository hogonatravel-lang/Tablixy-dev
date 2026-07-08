import { Link } from "react-router-dom";
import { AlertTriangle, QrCode, Globe, ShoppingBag } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function UnverifiedBanner({ hotel }) {
  if (!hotel || hotel.verificationStatus === "VERIFIED") return null;

  return (
    <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <AlertTriangle className="text-amber-400" size={22} />
        <div className="flex-1">
          <div className="font-semibold text-amber-100">Verification Pending</div>
          <p className="text-sm text-amber-200/70">
            You can set up your hotel now. QR codes stay blurred and customers cannot order until Tablixy approves (within 1 working day).
          </p>
        </div>
        <StatusBadge status="UNVERIFIED" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-xs text-white/70">
          <ShoppingBag size={14} className="text-[#00ff66]" /> Menu, staff, tables — allowed
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-xs text-white/70">
          <QrCode size={14} className="text-amber-400" /> QR codes — blurred & inactive
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-black/20 px-3 py-2 text-xs text-white/70">
          <Globe size={14} className="text-amber-400" /> Public page — not live
        </div>
        <Link
          to={`/menu/${hotel.hotelId}?table=1`}
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/10"
        >
          Preview guest block screen →
        </Link>
      </div>
    </div>
  );
}

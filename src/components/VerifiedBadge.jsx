import { BadgeCheck } from "lucide-react";

export default function VerifiedBadge({ className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#00ff66]/30 bg-[#00ff66]/10 px-2.5 py-1 text-xs font-semibold text-[#00ff66] ${className}`}
    >
      <BadgeCheck size={14} />
      Verified by Tablixy
    </span>
  );
}

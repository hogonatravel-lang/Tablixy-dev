import { STATUS_COLORS } from "../config/roles";

export default function StatusBadge({ status }) {
  const cls = STATUS_COLORS[status] || "bg-white/10 text-white/60";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${cls}`}
    >
      {String(status).replace(/_/g, " ").toLowerCase()}
    </span>
  );
}

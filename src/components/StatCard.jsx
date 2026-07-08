export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-white/40">
          {label}
        </span>
        {Icon && (
          <div className="rounded-lg bg-[#00ff66]/10 p-2 text-[#00ff66]">
            <Icon size={16} />
          </div>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-[#00ff66]/80">{hint}</div>}
    </div>
  );
}

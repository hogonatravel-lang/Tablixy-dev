export default function Input({ label, className = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/40">
          {label}
        </label>
      )}
      <input
        className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#00ff66]/50"
        {...props}
      />
    </div>
  );
}

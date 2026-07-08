export default function Card({ children, className = "", padding = true }) {
  return (
    <div
      className={`rounded-2xl border border-white/5 bg-[#05100a] ${padding ? "p-4" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

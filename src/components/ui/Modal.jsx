import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{
        background:
          "radial-gradient(ellipse at top, rgba(0,255,102,0.1), transparent 50%), rgba(3,9,6,0.92)",
        backdropFilter: "blur(8px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-3xl border border-white/10 bg-[#07140c] shadow-2xl`}>
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-white/50 hover:bg-white/10"
        >
          <X size={18} />
        </button>
        <div className="p-7">
          {title && <h2 className="mb-5 text-xl font-bold">{title}</h2>}
          {children}
        </div>
      </div>
    </div>
  );
}

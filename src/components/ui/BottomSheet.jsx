import { X } from "lucide-react";

export default function BottomSheet({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#05100a] p-5 animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex justify-center">
          <div className="h-1 w-12 rounded-full bg-white/20" />
        </div>
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-2 hover:bg-white/10">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

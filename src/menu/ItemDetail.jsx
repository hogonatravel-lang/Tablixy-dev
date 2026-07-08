import { X, Clock } from "lucide-react";

export default function ItemDetail({ item, onClose, onAdd, primary = "#00ff66" }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#05100a] sm:rounded-3xl">
        <img src={item.image} alt="" className="h-48 w-full object-cover" />
        <div className="p-5">
          <div className="mb-2 flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">{item.name}</h2>
              <p className="text-sm capitalize text-white/45">{item.category} · {item.diet}</p>
            </div>
            <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10">
              <X size={20} />
            </button>
          </div>

          <p className="mb-4 text-sm leading-relaxed text-white/65">{item.description}</p>

          <div className="mb-4 flex items-center gap-2 text-sm text-white/50">
            <Clock size={14} /> Prep time: {item.prepTime} minutes
          </div>

          <div className="mb-4 rounded-xl bg-black/30 p-3">
            <div className="mb-2 text-xs font-semibold uppercase text-white/40">Nutrition</div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div><div className="font-bold" style={{ color: primary }}>{item.nutrition?.calories}</div><div className="text-white/40">Cal</div></div>
              <div><div className="font-bold">{item.nutrition?.protein}g</div><div className="text-white/40">Protein</div></div>
              <div><div className="font-bold">{item.nutrition?.fat}g</div><div className="text-white/40">Fat</div></div>
              <div><div className="font-bold">{item.nutrition?.carbs}g</div><div className="text-white/40">Carbs</div></div>
            </div>
          </div>

          <div className="mb-5">
            <div className="mb-1 text-xs font-semibold uppercase text-white/40">Ingredients</div>
            <p className="text-sm text-white/60">{item.ingredients?.join(", ")}</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold" style={{ color: primary }}>₹{item.price}</span>
            {item.available ? (
              <button
                onClick={() => { onAdd(); onClose(); }}
                className="rounded-xl px-6 py-3 font-bold text-black"
                style={{ background: primary }}
              >
                Add to Order
              </button>
            ) : (
              <span className="text-red-400">Unavailable</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

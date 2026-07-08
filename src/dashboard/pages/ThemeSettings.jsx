import { useState } from "react";
import { updateHotel, updateHotelTheme } from "../../data/store";

const PRESETS = [
  { primary: "#00ff66", secondary: "#05100a", label: "Tablixy Green" },
  { primary: "#f59e0b", secondary: "#1a1005", label: "Amber Warmth" },
  { primary: "#3b82f6", secondary: "#0a1628", label: "Ocean Blue" },
  { primary: "#ec4899", secondary: "#1a0510", label: "Rose Pink" },
];

export default function ThemeSettings({ hotel, onUpdate }) {
  const [primary, setPrimary] = useState(hotel.theme?.primary || "#00ff66");
  const [secondary, setSecondary] = useState(hotel.theme?.secondary || hotel.theme?.accent || "#05100a");
  const [logo, setLogo] = useState(hotel.logo || "");

  const save = () => {
    updateHotelTheme(hotel.hotelId, { primary, secondary, accent: secondary });
    updateHotel(hotel.hotelId, { logo });
    onUpdate?.();
  };

  return (
    <div className="max-w-lg">
      <h2 className="mb-4 text-2xl font-bold">Theme Management</h2>
      <p className="mb-6 text-sm text-white/45">Applied automatically to customer menu & public page</p>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => { setPrimary(p.primary); setSecondary(p.secondary); }}
            className="rounded-xl border border-white/10 p-3 text-left text-sm hover:border-white/25"
          >
            <div className="mb-2 flex gap-1">
              <div className="h-6 w-6 rounded" style={{ background: p.primary }} />
              <div className="h-6 w-6 rounded" style={{ background: p.secondary }} />
            </div>
            {p.label}
          </button>
        ))}
      </div>

      <label className="mb-1 block text-xs text-white/45">Primary Color</label>
      <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="mb-4 h-10 w-full cursor-pointer rounded" />

      <label className="mb-1 block text-xs text-white/45">Secondary Color</label>
      <input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} className="mb-4 h-10 w-full cursor-pointer rounded" />

      <label className="mb-1 block text-xs text-white/45">Logo URL</label>
      <input
        value={logo}
        onChange={(e) => setLogo(e.target.value)}
        className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm outline-none"
        placeholder="https://..."
      />

      <div className="mb-4 rounded-2xl p-4" style={{ background: secondary, borderColor: primary, borderWidth: 2 }}>
        <div className="text-sm font-bold" style={{ color: primary }}>Menu Preview</div>
        <button className="mt-2 rounded-lg px-4 py-2 text-sm font-bold text-black" style={{ background: primary }}>
          Add to Order
        </button>
      </div>

      <button onClick={save} className="rounded-xl bg-[#00ff66] px-5 py-3 font-bold text-black">
        Save Theme
      </button>
    </div>
  );
}

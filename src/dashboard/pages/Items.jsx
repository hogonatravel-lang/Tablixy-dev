import { useState, useEffect } from "react";
import {
  getItems,
  saveItem,
  softDeleteItem,
  toggleItemAvailability,
} from "../../data/store";
import { MENU_CATEGORIES } from "../../data/dummyData";

const DEFAULT_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";

export default function Items({ hotelId = "HTL-928374" }) {
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [form, setForm] = useState({
    name: "", price: "", category: "Lunch", diet: "veg", description: "",
    prepTime: 15, available: true, image: DEFAULT_IMG, ingredients: "",
  });

  const load = () => setItems(getItems(true).filter((i) => !i.isDeleted));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    let data = [...items];
    if (search) data = data.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));
    if (catFilter !== "all") data = data.filter((i) => i.category === catFilter);
    setFiltered(data);
  }, [search, catFilter, items]);

  const save = () => {
    if (!form.name || !form.price) return;
    const payload = {
      ...form,
      price: Number(form.price),
      prepTime: Number(form.prepTime),
      ingredients: form.ingredients.split(",").map((s) => s.trim()).filter(Boolean),
    };
    saveItem(editing ? { ...payload, id: editing.id } : payload, hotelId);
    setShowModal(false);
    load();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Menu Management</h2>
          <p className="text-sm text-white/45">Out-of-stock items hidden from customer menu instantly</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} className="rounded-xl bg-[#00ff66] px-4 py-2.5 font-bold text-black">
          + Add Item
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="rounded-xl border border-white/10 bg-[#05100a] px-3 py-2 text-sm outline-none" />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-xl border border-white/10 bg-[#05100a] px-3 py-2 text-sm">
          <option value="all">All</option>
          {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-2xl border border-white/5 bg-[#05100a]">
            <img src={item.image} alt="" className="h-36 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold">{item.name}</h3>
                <button
                  onClick={() => { toggleItemAvailability(item.id, hotelId); load(); }}
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${item.available ? "bg-[#00ff66]/20 text-[#00ff66]" : "bg-red-500/20 text-red-400"}`}
                >
                  {item.available ? "Available" : "Out of Stock"}
                </button>
              </div>
              <p className="text-sm text-[#00ff66]">₹{item.price}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => { setEditing(item); setForm({ ...item, ingredients: item.ingredients?.join(", ") || "" }); setShowModal(true); }} className="flex-1 rounded-lg bg-white/10 py-2 text-sm">Edit</button>
                <button onClick={() => { softDeleteItem(item.id, hotelId); load(); }} className="rounded-lg bg-red-500/80 px-3 py-2 text-sm">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto space-y-3 rounded-2xl bg-[#05100a] p-5">
            <h3 className="font-semibold">{editing ? "Edit" : "Add"} Item</h3>
            {["name", "price", "description", "image", "ingredients", "prepTime"].map((f) => (
              <input key={f} placeholder={f} type={["price", "prepTime"].includes(f) ? "number" : "text"} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm" />
            ))}
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm">
              {MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} />
              Available
            </label>
            <div className="flex gap-2">
              <button onClick={save} className="flex-1 rounded-xl bg-[#00ff66] py-2.5 font-bold text-black">Save</button>
              <button onClick={() => setShowModal(false)} className="rounded-xl bg-white/10 px-4">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

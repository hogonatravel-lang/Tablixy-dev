import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMenuForCustomer,
  isHotelVerified,
  getActiveTableOrder,
  getActiveRoomOrder,
  appendToOrder,
  subscribeRealtime,
} from "../data/store";
import { MENU_CATEGORIES } from "../data/dummyData";
import { Bell, Minus, Plus, Search, Clock, AlertCircle, ShoppingBag, ArrowLeft } from "lucide-react";
import BottomSheet from "../components/ui/BottomSheet";
import VerifiedBadge from "../components/VerifiedBadge";
import CallServiceModal from "../components/CallServiceModal";

export default function MenuPage({ hotel, tableNo, roomNo, displayNo }) {
  const navigate = useNavigate();
  const hotelId = hotel.hotelId;
  const isRoom = Boolean(roomNo);
  const locationLabel = isRoom ? `Room ${roomNo}` : `Table ${tableNo || displayNo || "1"}`;
  const verified = isHotelVerified(hotelId);
  const primary = hotel.theme?.primary || "#00ff66";
  const secondary = hotel.theme?.secondary || hotel.theme?.accent || "#0b1a10";

  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [stillHungry, setStillHungry] = useState(false);
  const [showService, setShowService] = useState(false);

  const load = () => {
    setItems(getMenuForCustomer(hotelId));
    setActiveOrder(
      isRoom ? getActiveRoomOrder(hotelId, roomNo) : getActiveTableOrder(hotelId, tableNo || displayNo)
    );
  };

  useEffect(() => {
    load();
    return subscribeRealtime("orders", load);
  }, [hotelId, tableNo, roomNo, displayNo, isRoom]);

  const cartItems = items.filter((i) => cart[i.id]);
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = cartItems.reduce((s, i) => s + i.price * cart[i.id], 0);

  const visible = items.filter((i) => {
    if (category !== "all" && i.category !== category) return false;
    if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const add = (item) => setCart((p) => ({ ...p, [item.id]: (p[item.id] || 0) + 1 }));
  const remove = (item) =>
    setCart((p) => {
      const c = (p[item.id] || 0) - 1;
      if (c <= 0) {
        const u = { ...p };
        delete u[item.id];
        return u;
      }
      return { ...p, [item.id]: c };
    });

  const placeOrder = () => {
    if (!verified || totalItems === 0) return;
    const selected = cartItems.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      qty: cart[i.id],
    }));

    if (stillHungry && activeOrder) {
      appendToOrder(activeOrder.id, selected);
      setCart({});
      setStillHungry(false);
      navigate(`/order-status/${hotelId}/${activeOrder.id}`);
      return;
    }

    navigate(`/order/${hotelId}`, {
      state: {
        tableNo: isRoom ? null : tableNo || displayNo,
        roomNo: isRoom ? roomNo : null,
        source: isRoom ? "room" : "table",
        items: selected,
      },
    });
  };

  if (!verified) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center text-white" style={{ background: secondary }}>
        <AlertCircle className="mb-4 text-amber-400" size={48} />
        <h1 className="mb-2 text-xl font-bold">{hotel.hotelName}</h1>
        <span className="mb-4 rounded-full bg-amber-500/20 px-4 py-1.5 text-sm text-amber-300">Verification Pending</span>
        <p className="max-w-xs text-sm text-white/50">This hotel is not live yet. Ordering opens after Tablixy approval.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-28 text-white" style={{ background: secondary }}>
      {/* Sticky header */}
      <header className="sticky top-0 z-20 border-b border-white/10 px-4 py-3 backdrop-blur-md" style={{ background: `${secondary}ee` }}>
        <div className="flex items-center gap-3">
          {isRoom && (
            <button
              onClick={() => navigate(`/room/${hotelId}?room=${roomNo}`)}
              className="rounded-xl p-2 hover:bg-white/10"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <img src={hotel.logo} alt="" className="h-11 w-11 rounded-2xl object-cover ring-2 ring-white/10" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-bold">{hotel.hotelName}</h1>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/45">
                {locationLabel}{isRoom ? " · Room service" : ""}
              </span>
              <VerifiedBadge className="scale-[0.85]" />
            </div>
          </div>
          {activeOrder && (
            <button
              onClick={() => navigate(`/order-status/${hotelId}/${activeOrder.id}`)}
              className="rounded-full px-3 py-1 text-xs font-bold text-black"
              style={{ background: primary }}
            >
              Track
            </button>
          )}
        </div>

        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes…"
            className="w-full rounded-2xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-4 text-sm outline-none"
          />
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {["all", ...MENU_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold capitalize"
              style={{
                background: category === c ? primary : "rgba(255,255,255,0.08)",
                color: category === c ? "#000" : "rgba(255,255,255,0.7)",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {activeOrder && !stillHungry && (
        <button
          onClick={() => setStillHungry(true)}
          className="mx-4 mt-4 w-[calc(100%-2rem)] rounded-2xl border py-3 text-sm font-bold"
          style={{ borderColor: `${primary}44`, color: primary, background: `${primary}11` }}
        >
          Still Hungry? · {activeOrder.orderNumber}
        </button>
      )}

      {/* Mobile food grid — image on top */}
      <div className="grid grid-cols-2 gap-3 p-4">
        {visible.map((item) => {
          const qty = cart[item.id] || 0;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/5 bg-black/25"
              onClick={() => setDetail(item)}
            >
              <img src={item.image} alt="" className="h-28 w-full object-cover" />
              <div className="p-2.5">
                <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                <div className="flex items-center gap-1 text-[10px] text-white/40">
                  <Clock size={10} /> {item.prepTime}m
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-bold" style={{ color: primary }}>₹{item.price}</span>
                  <div onClick={(e) => e.stopPropagation()}>
                    {qty > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => remove(item)} className="flex h-7 w-7 items-center justify-center rounded-lg text-black" style={{ background: primary }}><Minus size={14} /></button>
                        <span className="w-4 text-center text-xs font-bold">{qty}</span>
                        <button onClick={() => add(item)} className="flex h-7 w-7 items-center justify-center rounded-lg text-black" style={{ background: primary }}><Plus size={14} /></button>
                      </div>
                    ) : (
                      <button onClick={() => add(item)} className="rounded-lg px-2.5 py-1 text-xs font-bold text-black" style={{ background: primary }}>ADD</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Service bell */}
      <button
        onClick={() => setShowService(true)}
        className="fixed bottom-24 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full text-black shadow-lg"
        style={{ background: primary }}
      >
        <Bell size={20} />
      </button>

      {/* Floating cart pill */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 p-3 backdrop-blur-md" style={{ background: `${secondary}f5` }}>
          <div className="mx-auto max-w-lg">
            <button
              onClick={placeOrder}
              className="flex w-full items-center justify-between rounded-2xl px-5 py-4 font-bold text-black"
              style={{ background: primary }}
            >
              <span className="flex items-center gap-2">
                <ShoppingBag size={18} />
                {stillHungry ? "Add to order" : "Place Order"} · {totalItems}
              </span>
              <span>₹{subtotal}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom sheet item detail */}
      <BottomSheet open={!!detail} onClose={() => setDetail(null)}>
        {detail && (
          <>
            <img src={detail.image} alt="" className="mb-4 h-44 w-full rounded-2xl object-cover" />
            <h2 className="mb-1 text-xl font-bold">{detail.name}</h2>
            <p className="mb-2 text-sm text-white/50">{detail.category} · {detail.prepTime} min</p>
            <p className="mb-4 text-sm leading-relaxed text-white/70">{detail.description}</p>
            <div className="mb-4 flex justify-between">
              <span className="text-2xl font-bold" style={{ color: primary }}>₹{detail.price}</span>
              <button
                onClick={() => { add(detail); setDetail(null); }}
                className="rounded-xl px-6 py-2.5 font-bold text-black"
                style={{ background: primary }}
              >
                Add to Cart
              </button>
            </div>
          </>
        )}
      </BottomSheet>

      {showService && (
        <CallServiceModal
          hotelId={hotelId}
          tableNo={isRoom ? null : tableNo || displayNo}
          roomNo={isRoom ? roomNo : null}
          primaryColor={primary}
          onClose={() => setShowService(false)}
        />
      )}
    </div>
  );
}

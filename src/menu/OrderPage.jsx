import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  addOrder,
  getHotel,
  setTableSession,
  getOrderById,
} from "../data/store";
import { calcTax } from "../data/dummyData";
import { CreditCard, Smartphone, Banknote, Wallet } from "lucide-react";

const METHODS = [
  { key: "UPI", label: "UPI", icon: Smartphone },
  { key: "CARD", label: "Credit / Debit Card", icon: CreditCard },
  { key: "CASH", label: "Cash at Counter", icon: Banknote },
];

export default function OrderPage() {
  const { state } = useLocation();
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const hotel = getHotel(hotelId);

  if (!state?.items?.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0b1a10] p-6 text-white">
        <p className="text-white/50">No items in cart</p>
        <button
          onClick={() =>
            navigate(
              isRoom ? `/menu/${hotelId}?room=${roomNo}` : `/menu/${hotelId}?table=${tableNo || 1}`
            )
          }
          className="rounded-xl bg-[#00ff66] px-5 py-3 font-bold text-black"
        >
          Back to Menu
        </button>
      </div>
    );
  }

  const { tableNo, roomNo, source, items, existingOrderId, isAppend } = state;
  const isRoom = source === "room" || Boolean(roomNo);
  const locationLabel = isRoom ? `Room ${roomNo}` : `Table ${tableNo}`;
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = calcTax(subtotal);
  const total = subtotal + tax;

  const pay = (method) => {
    let order;
    if (isAppend && existingOrderId) {
      order = getOrderById(existingOrderId);
      navigate(isRoom ? `/menu/${hotelId}?room=${roomNo}` : `/menu/${hotelId}?table=${tableNo}`);
      return;
    }

    order = addOrder({
      hotelId,
      tableNo: isRoom ? null : tableNo,
      roomNo: isRoom ? roomNo : null,
      source: isRoom ? "room" : "table",
      items,
      subtotal,
      tax,
      totalAmount: total,
      paymentMethod: method,
      paymentStatus: method === "CASH" ? "pending" : "paid",
      status: "placed",
    });

    setTableSession(hotelId, isRoom ? roomNo : tableNo, { orderId: order.id, orderNumber: order.orderNumber });
    navigate(`/order-status/${hotelId}/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-[#0b1a10] p-6 text-white">
      <div className="mx-auto max-w-md">
        <p className="mb-1 text-xs font-semibold uppercase text-[#00ff66]">{hotel?.hotelName}</p>
        <h2 className="mb-1 text-2xl font-bold">
          {isAppend ? "Add to Order" : "Confirm Order"}
        </h2>
        <p className="mb-6 text-sm text-white/45">{locationLabel}{isRoom ? " · Deliver to room" : ""}</p>

        <div className="mb-6 space-y-2 rounded-2xl border border-white/5 bg-[#05100a] p-4">
          {items.map((i) => (
            <div key={i.id} className="flex justify-between text-sm">
              <span>{i.name} × {i.qty}</span>
              <span>₹{i.price * i.qty}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-white/10 pt-2 text-sm text-white/50">
            <span>Subtotal</span><span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-sm text-white/50">
            <span>Tax (5%)</span><span>₹{tax}</span>
          </div>
          <div className="flex justify-between pt-1 text-lg font-bold">
            <span>Total</span>
            <span className="text-[#00ff66]">₹{total}</span>
          </div>
        </div>

        <p className="mb-3 text-sm font-semibold text-white/60">Select payment method</p>
        <div className="space-y-2">
          {METHODS.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.key}
                onClick={() => pay(m.key)}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#05100a] px-4 py-4 text-left transition hover:border-[#00ff66]/40"
              >
                <Icon className="text-[#00ff66]" size={22} />
                <span className="font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

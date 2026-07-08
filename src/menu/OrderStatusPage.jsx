import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getOrderById, getHotel, subscribeRealtime } from "../data/store";
import VerifiedBadge from "../components/VerifiedBadge";
import Button from "../components/ui/Button";
import { CheckCircle, Circle } from "lucide-react";

const STEPS = ["placed", "accepted", "preparing", "ready", "delivered", "paid"];

const labels = {
  placed: "Order Placed",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready to Serve",
  delivered: "Delivered",
  paid: "Paid",
};

export default function OrderStatusPage() {
  const { hotelId, orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const hotel = getHotel(hotelId);
  const primary = hotel?.theme?.primary || "#00ff66";

  const load = () => setOrder(getOrderById(orderId));

  useEffect(() => {
    load();
    return subscribeRealtime("orders", load);
  }, [orderId]);

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05100a] text-white/50">
        Loading order…
      </div>
    );
  }

  const isRoom = order.source === "room" || Boolean(order.roomNo);
  const locationLabel = isRoom ? `Room ${order.roomNo}` : `Table ${order.tableNo}`;
  const menuBack = isRoom
    ? `/menu/${hotelId}?room=${order.roomNo}`
    : `/menu/${hotelId}?table=${order.tableNo}`;
  const roomBack = isRoom ? `/room/${hotelId}?room=${order.roomNo}` : menuBack;
  const isPaid = order.paymentStatus === "paid";
  const currentIdx = STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-[#05100a] px-4 py-6 text-white">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <img src={hotel?.logo} alt="" className="h-10 w-10 rounded-xl object-cover" />
          <div>
            <div className="font-bold">{hotel?.hotelName}</div>
            <div className="text-xs text-white/45">
              {locationLabel}{isRoom ? " · Room delivery" : ""}
            </div>
          </div>
          <VerifiedBadge className="ml-auto scale-90" />
        </div>

        <div className="mb-2 font-mono text-sm text-white/45">{order.orderNumber}</div>
        <h1 className="mb-6 text-2xl font-bold">Order Status</h1>

        <div className="mb-8 space-y-4">
          {STEPS.map((s, i) => {
            const done = i <= currentIdx || (s === "paid" && isPaid);
            const active = STEPS[currentIdx] === s || (s === "paid" && isPaid);
            return (
              <div key={s} className="flex items-center gap-4">
                {done ? (
                  <CheckCircle size={22} style={{ color: primary }} />
                ) : (
                  <Circle size={22} className="text-white/20" />
                )}
                <div>
                  <div className={`font-semibold ${active ? "" : "text-white/40"}`} style={active ? { color: primary } : {}}>
                    {labels[s]}
                  </div>
                  {active && <div className="text-xs text-white/40">In progress…</div>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-6 rounded-2xl border border-white/5 bg-black/30 p-4">
          {order.items?.map((i, idx) => (
            <div key={idx} className="flex justify-between py-1 text-sm">
              <span>{i.name} × {i.qty}</span>
              <span>₹{i.price * i.qty}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-bold">
            <span>Total</span>
            <span style={{ color: primary }}>₹{order.totalAmount}</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            className="w-full"
            style={{ background: primary }}
            onClick={() => navigate(menuBack)}
          >
            Still Hungry? Add More
          </Button>

          {!isPaid && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() =>
                navigate(`/order/${hotelId}`, {
                  state: {
                    tableNo: order.tableNo,
                    roomNo: order.roomNo,
                    source: order.source,
                    items: order.items,
                    payExisting: order.id,
                  },
                })
              }
            >
              Pay Now
            </Button>
          )}

          {isPaid && (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate(`/invoice/${hotelId}/${order.id}`, { state: { justPaid: true } })}
            >
              View Invoice
            </Button>
          )}

          <Link to={isRoom ? roomBack : menuBack} className="block text-center text-sm text-white/40 hover:text-white">
            ← {isRoom ? "Back to room services" : "Back to menu"}
          </Link>
        </div>
      </div>
    </div>
  );
}

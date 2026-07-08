import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  getOrderById,
  updateOrder,
  getHotel,
  clearTableSession,
  addFeedback,
} from "../data/store";
import { Download, Star } from "lucide-react";

export default function InvoicePage() {
  const { hotelId, orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [scores, setScores] = useState({ foodQuality: 0, service: 0, cleanliness: 0, overall: 0 });
  const [comment, setComment] = useState("");
  const hotel = getHotel(hotelId);

  useEffect(() => {
    setOrder(getOrderById(orderId));
    if (location.state?.justPaid) {
      setTimeout(() => setShowFeedback(true), 800);
    }
  }, [orderId, location.state]);

  const submitFeedback = () => {
    addFeedback({
      hotelId,
      tableNo: order.tableNo,
      orderId: order.id,
      rating: scores.overall || rating,
      ...scores,
      comment,
    });
    setShowFeedback(false);
  };

  const markPaid = () => {
    updateOrder(orderId, { status: "paid", paymentStatus: "paid" });
    clearTableSession(hotelId, order.tableNo);
    setOrder(getOrderById(orderId));
    setShowFeedback(true);
  };

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1a10] text-white/50">
        Invoice not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1a10] p-6 text-white">
      <div className="mx-auto max-w-md">
        <div id="invoice-print" className="rounded-2xl border border-white/5 bg-[#05100a] p-6">
          <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
            <img src={hotel?.logo} alt="" className="h-12 w-12 rounded-xl object-cover" />
            <div>
              <div className="font-bold">{hotel?.hotelName}</div>
              <div className="text-xs text-white/40">{hotel?.address}</div>
              <div className="text-xs text-white/40">GST: {hotel?.gst}</div>
            </div>
          </div>

          <div className="mb-4 flex justify-between text-sm">
            <div>
              <div className="text-white/45">Order</div>
              <div className="font-mono font-semibold text-[#00ff66]">{order.orderNumber}</div>
            </div>
            <div className="text-right">
              <div className="text-white/45">Table</div>
              <div className="font-semibold">{order.tableNo}</div>
            </div>
          </div>

          {order.items.map((i, idx) => (
            <div key={idx} className="mb-2 flex justify-between text-sm">
              <span>{i.name} × {i.qty}</span>
              <span>₹{i.price * i.qty}</span>
            </div>
          ))}

          <hr className="my-4 border-white/10" />
          <div className="space-y-1 text-sm text-white/60">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>₹{order.tax}</span></div>
          </div>
          <div className="mt-2 flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-[#00ff66]">₹{order.totalAmount}</span>
          </div>
          <p className="mt-2 text-xs text-white/40">
            Payment: {order.paymentMethod || "Pending"} · {order.paymentStatus}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00ff66] py-4 font-bold text-black"
        >
          <Download size={18} /> Download Invoice
        </button>

        {order.paymentStatus === "pending" && (
          <button
            onClick={markPaid}
            className="mt-3 w-full rounded-2xl border border-[#00ff66]/40 py-4 font-bold"
          >
            Mark as Paid (Cash)
          </button>
        )}

        <button
          onClick={() => setShowFeedback(true)}
          className="mt-3 w-full py-3 text-sm text-white/45 hover:text-white"
        >
          Leave Feedback
        </button>

        <button
          onClick={() => navigate(`/menu/${hotelId}?table=${order.tableNo}`)}
          className="mt-2 w-full py-2 text-sm text-[#00ff66]"
        >
          ← Back to Menu (Still Hungry?)
        </button>
      </div>

      {showFeedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#05100a] p-6">
            <h3 className="mb-4 text-center text-lg font-bold">Rate your experience</h3>

            <div className="mb-4 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => { setRating(n); setScores((s) => ({ ...s, overall: n })); }}>
                  <Star
                    size={28}
                    className={n <= (scores.overall || rating) ? "fill-[#00ff66] text-[#00ff66]" : "text-white/20"}
                  />
                </button>
              ))}
            </div>

            {["foodQuality", "service", "cleanliness"].map((key) => (
              <div key={key} className="mb-3">
                <label className="mb-1 block text-xs capitalize text-white/45">{key.replace(/([A-Z])/g, " $1")}</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setScores((s) => ({ ...s, [key]: n }))}
                      className={`h-8 w-8 rounded-lg text-sm font-bold ${
                        n <= scores[key] ? "bg-[#00ff66] text-black" : "bg-white/10"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comments (optional)"
              className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 p-3 text-sm outline-none"
              rows={3}
            />

            <button
              onClick={submitFeedback}
              className="w-full rounded-xl bg-[#00ff66] py-3 font-bold text-black"
            >
              Submit Feedback
            </button>
            <button onClick={() => setShowFeedback(false)} className="mt-2 w-full text-sm text-white/40">
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

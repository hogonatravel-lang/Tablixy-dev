import { useEffect, useState } from "react";
import { getOrdersPaginated } from "../../data/store";
import StatusBadge from "../../components/StatusBadge";
import Pagination from "../../components/Pagination";

export default function Orders({ hotelId }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], totalPages: 1 });

  const load = () => setResult(getOrdersPaginated(hotelId, page));

  useEffect(() => { load(); }, [hotelId, page]);

  if (!result.data.length && page === 1) {
    return (
      <div>
        <h2 className="text-2xl font-bold">Orders</h2>
        <p className="mt-2 text-white/50">No orders yet</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Live Orders & History</h2>
      <p className="mb-5 text-sm text-white/45">Paginated — 20 per page (Firebase Rule 10)</p>
      <div className="space-y-3">
        {result.data.map((order) => (
          <div key={order.id} className="rounded-2xl border border-white/5 bg-[#05100a] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono font-semibold text-[#00ff66]">{order.orderNumber}</span>
                <span className="ml-2 text-sm text-white/45">Table {order.tableNo}</span>
              </div>
              <div className="flex gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus === "paid" ? "paid" : "PENDING"} />
              </div>
            </div>
            <div className="space-y-1 text-sm text-white/75">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>{item.name} × {item.qty}</span>
                  <span>₹{item.price * item.qty}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-white/5 pt-3 font-bold">
              <span>Total</span>
              <span>₹{order.totalAmount}</span>
            </div>
          </div>
        ))}
      </div>
      <Pagination page={page} totalPages={result.totalPages} onPageChange={setPage} />
    </div>
  );
}

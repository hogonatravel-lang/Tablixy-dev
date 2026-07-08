import StatCard from "../components/StatCard";
import { ClipboardList, IndianRupee, Table2, Star, TrendingUp } from "lucide-react";
import { DAILY_SUMMARY } from "../data/dummyData";

export default function DailySummary() {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">Daily Summary</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Orders Today" value={DAILY_SUMMARY.ordersToday} icon={ClipboardList} />
        <StatCard label="Revenue Today" value={`₹${DAILY_SUMMARY.revenueToday.toLocaleString()}`} icon={IndianRupee} />
        <StatCard label="Active Tables" value={DAILY_SUMMARY.activeTables} icon={Table2} />
        <StatCard label="Feedback Score" value={`${DAILY_SUMMARY.feedbackScore} ⭐`} icon={Star} />
        <StatCard label="Top Seller" value={DAILY_SUMMARY.topSellingItem} icon={TrendingUp} hint={`${DAILY_SUMMARY.qrScansToday} QR scans`} />
      </div>
    </div>
  );
}

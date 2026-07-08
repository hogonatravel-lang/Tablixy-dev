import { useState, useEffect } from "react";
import { getAttendance, getMonthlyAttendance, getStaff } from "../../data/store";

export default function AttendancePanel({ hotelId }) {
  const [today, setToday] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    setToday(getAttendance(hotelId));
    setMonthly(getMonthlyAttendance(hotelId));
    setStaff(getStaff(hotelId));
  }, [hotelId]);

  const staffName = (id) => staff.find((s) => s.id === id)?.name || id;

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold">Staff Attendance</h2>

      <div className="mb-6 rounded-2xl border border-white/5 bg-[#05100a] p-5">
        <h3 className="mb-3 font-semibold">Today — {today?.date}</h3>
        {today?.entries?.length ? (
          <div className="space-y-2">
            {today.entries.map((e, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{staffName(e.staffId)}</span>
                <span className="text-white/45">
                  {new Date(e.checkIn).toLocaleTimeString()}
                  {e.checkOut ? ` → ${new Date(e.checkOut).toLocaleTimeString()}` : " · On duty"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-white/40">No check-ins today</p>
        )}
      </div>

      <div className="rounded-2xl border border-white/5 bg-[#05100a] p-5">
        <h3 className="mb-3 font-semibold">Monthly Log</h3>
        {monthly.length ? (
          <div className="space-y-2 text-sm">
            {monthly.map((d) => (
              <div key={d.date} className="flex justify-between border-b border-white/5 py-2">
                <span>{d.date}</span>
                <span className="text-white/45">{d.entries?.length || 0} entries</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-white/40">No monthly records yet</p>
        )}
      </div>
    </div>
  );
}

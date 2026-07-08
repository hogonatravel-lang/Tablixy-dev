import { useEffect, useState } from "react";
import {
  getStaff,
  toggleStaffVerified,
  subscribeData,
} from "../../data/store";

const Staff = ({ hotelId }) => {
  const [staff, setStaff] = useState([]);

  const load = () => setStaff(getStaff(hotelId));

  useEffect(() => {
    load();
    return subscribeData(load);
  }, [hotelId]);

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Staff</h2>
      <p className="mb-5 text-sm text-white/45">
        {staff.length} team members · toggle verify to approve
      </p>

      {staff.length === 0 && (
        <p className="text-white/50">No staff found for this hotel</p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-white/5 bg-[#05100a] p-5"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00ff66] font-bold text-black">
                  {s.name?.[0]}
                </div>
                <div>
                  <h3 className="font-semibold">{s.name}</h3>
                  <span className="text-xs capitalize text-white/45">
                    {s.role || "staff"}
                  </span>
                </div>
              </div>

              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={!!s.verified}
                  onChange={() => {
                    toggleStaffVerified(s.id);
                    load();
                  }}
                />
                <div className="h-6 w-11 rounded-full bg-white/15 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:bg-[#00ff66] peer-checked:after:translate-x-full" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-xs text-white/40">Days Worked</p>
                <p className="mt-1 text-lg font-bold">{s.daysWorked ?? 0}</p>
              </div>
              <div className="rounded-xl bg-black/25 p-3">
                <p className="text-xs text-white/40">Leaves</p>
                <p className="mt-1 text-lg font-bold">{s.leavesTaken ?? 0}</p>
              </div>
            </div>

            <div className="mt-3 text-xs">
              {s.verified ? (
                <span className="text-[#00ff66]">Verified</span>
              ) : (
                <span className="text-amber-400">Pending approval</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Staff;

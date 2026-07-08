import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getHotel, getRoomByNumber } from "../data/store";
import VerifiedBadge from "../components/VerifiedBadge";
import RoomServicesPage from "./RoomServicesPage";

export default function RoomEntry() {
  const { hotelId } = useParams();
  const [params] = useSearchParams();
  const roomNo = params.get("room") || "101";
  const [phase, setPhase] = useState("welcome");
  const [hotel, setHotel] = useState(null);
  const [room, setRoom] = useState(null);

  useEffect(() => {
    const h = getHotel(hotelId);
    setHotel(h);
    setRoom(getRoomByNumber(hotelId, roomNo));
    const t = setTimeout(() => setPhase("services"), 2400);
    return () => clearTimeout(t);
  }, [hotelId, roomNo]);

  if (!hotel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05100a] text-white/50">
        Hotel not found
      </div>
    );
  }

  if (phase === "welcome") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#05100a] px-6 text-center text-white">
        <div className="mb-6 animate-pulse">
          <img
            src={hotel.logo}
            alt=""
            className="mx-auto h-24 w-24 rounded-3xl object-cover ring-4 ring-[#00ff66]/30"
          />
        </div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#00ff66]">
          Welcome to your room
        </p>
        <h1 className="mb-2 text-3xl font-extrabold md:text-4xl">{hotel.hotelName}</h1>
        <p className="mb-4 text-2xl font-bold text-white/80">Room {roomNo}</p>
        {room && (
          <p className="mb-4 text-sm text-white/45">
            {room.type} · Floor {room.floor}
          </p>
        )}
        {hotel.verificationStatus === "VERIFIED" ? (
          <VerifiedBadge className="mb-4" />
        ) : (
          <span className="mb-4 inline-flex rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-1.5 text-sm font-semibold text-amber-300">
            Verification Pending
          </span>
        )}
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 animate-bounce rounded-full bg-[#00ff66]"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <p className="mt-6 text-xs text-white/35">Loading room services…</p>
      </div>
    );
  }

  return <RoomServicesPage hotel={hotel} roomNo={roomNo} room={room} />;
}

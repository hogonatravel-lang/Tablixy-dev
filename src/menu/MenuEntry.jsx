import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getHotel } from "../data/store";
import VerifiedBadge from "../components/VerifiedBadge";
import MenuPage from "./MenuPage";

export default function MenuEntry() {
  const { hotelId } = useParams();
  const [params] = useSearchParams();
  const tableNo = params.get("table");
  const roomNo = params.get("room");
  const locationLabel = roomNo ? `Room ${roomNo}` : `Table ${tableNo || "1"}`;
  const displayNo = roomNo || tableNo || "1";
  const [phase, setPhase] = useState("welcome");
  const [hotel, setHotel] = useState(null);

  useEffect(() => {
    setHotel(getHotel(hotelId));
    const t = setTimeout(() => setPhase("menu"), 2800);
    return () => clearTimeout(t);
  }, [hotelId]);

  if (!hotel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05100a] text-white/50">
        Loading…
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
          Welcome to
        </p>
        <h1 className="mb-4 text-3xl font-extrabold md:text-4xl">{hotel.hotelName}</h1>
        {hotel.verificationStatus === "VERIFIED" ? (
          <VerifiedBadge className="mb-4" />
        ) : (
          <span className="mb-4 inline-flex rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-1.5 text-sm font-semibold text-amber-300">
            Verification Pending
          </span>
        )}
        <p className="mb-8 text-white/50">{locationLabel}</p>
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 animate-bounce rounded-full bg-[#00ff66]"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <p className="mt-6 text-xs text-white/35">Loading your menu…</p>
      </div>
    );
  }

  return <MenuPage hotel={hotel} tableNo={tableNo} roomNo={roomNo} displayNo={displayNo} />;
}

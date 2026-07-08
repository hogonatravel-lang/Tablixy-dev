import { useState } from "react";
import { Link } from "react-router-dom";
import { Play, Rocket, CheckCircle, QrCode } from "lucide-react";
import SignInModal from "../auth/SignInModal";
import HotelRegistrationModal from "../auth/HotelRegistrationModal";
import { HOTEL, OWNER_STATS } from "../data/dummyData";

const Hero = () => {
  const [showSignIn, setShowSignIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[#00ff66]/[0.07] blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-emerald-900/40 blur-[80px]" />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center gap-14 lg:flex-row lg:gap-20">
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#00ff66]/25 bg-[#00ff66]/10 px-3 py-1.5 text-xs font-semibold text-[#00ff66]">
            <QrCode size={14} />
            Hotel QR Ordering · Demo Mode
          </div>

          <h1 className="mb-6 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
            <span className="block text-white/90">Tablixy</span>
            <span className="mt-2 block text-3xl font-bold text-white/70 md:text-4xl">
              Scan. Order. Serve.
            </span>
            <span className="mt-3 block text-[#00ff66]">Faster dining.</span>
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-gray-400 md:text-xl lg:mx-0">
            Guests scan a table QR, browse your menu, and order in seconds —
            while managers run the floor from one live dashboard. No app download.
          </p>

          <div className="mb-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
            <button
              onClick={() => setShowRegister(true)}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#00ff66] px-8 py-4 font-bold text-[#05100a] transition-all hover:bg-[#00e65c] sm:w-auto"
            >
              <Rocket className="h-5 w-5 transition group-hover:-translate-y-0.5" />
              Register Your Hotel
            </button>
            <Link
              to={`/menu/${HOTEL.hotelId}?table=4`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-8 py-4 font-bold text-white transition-all hover:bg-white/10 sm:w-auto"
            >
              <Play className="h-5 w-5" />
              Try Guest Menu (Mobile)
            </Link>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <Link to="/demo" className="text-sm text-[#00ff66] hover:underline">Open Demo Hub →</Link>
            <button onClick={() => setShowSignIn(true)} className="text-sm text-white/50 hover:text-white">Staff login</button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <CheckCircle className="h-5 w-5 text-[#00ff66]" />
              Guests order via QR — no account needed
            </div>
          </div>
        </div>

        <div className="relative w-full max-w-xl flex-1">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0c1d12]/90 p-6 shadow-2xl shadow-black/40">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500/50" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/50" />
                <div className="h-3 w-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-xs font-medium text-white/40">
                {HOTEL.hotelName}
              </span>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-black/30 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Today Revenue
                </p>
                <p className="text-2xl font-bold">
                  ₹{OWNER_STATS.todaySales.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-[#00ff66]">+18% vs yesterday</p>
              </div>
              <div className="rounded-2xl bg-black/30 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Active Tables
                </p>
                <p className="text-2xl font-bold">
                  {OWNER_STATS.activeTables}/{HOTEL.tables}
                </p>
                <p className="mt-1 text-xs text-[#00ff66]">
                  Peak 1–3 PM
                </p>
              </div>
            </div>

            <div className="mb-2 flex items-end justify-between text-xs text-white/40">
              <span>Orders this week</span>
              <span className="text-[#00ff66]">
                {OWNER_STATS.totalOrders} today
              </span>
            </div>
            <div className="flex h-28 items-end gap-2 px-1">
              {[40, 60, 35, 80, 100, 72, 50].map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t-md transition-all duration-700 ${
                    i === 4 ? "bg-[#00ff66]" : "bg-white/10"
                  }`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          <div className="absolute -left-6 bottom-[-8%] z-10 hidden w-[230px] -rotate-3 transform overflow-hidden rounded-[36px] border-[7px] border-[#1a1a1a] bg-black p-1.5 shadow-2xl transition-transform duration-500 hover:rotate-0 md:block md:w-[260px]">
            <div className="overflow-hidden rounded-[28px] bg-white">
              <div className="absolute left-1/2 top-0 z-20 h-5 w-1/3 -translate-x-1/2 rounded-b-xl bg-black" />
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80"
                alt="Menu preview"
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <h3 className="mb-1 text-lg font-bold text-black">
                  Classic Cheeseburger
                </h3>
                <p className="mb-3 text-xs text-gray-500">
                  Prime beef, cheddar, lettuce, tomato.
                </p>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-black">₹299</span>
                  <span className="rounded-lg bg-[#00ff66] px-3 py-1 text-xs font-bold text-black">
                    ADD
                  </span>
                </div>
                <div className="mt-3 rounded-xl bg-[#00ff66] py-3 text-center text-sm font-black text-black">
                  Table 4 · Order Now
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSignIn && (
        <SignInModal
          onClose={() => setShowSignIn(false)}
          onRegister={() => { setShowSignIn(false); setShowRegister(true); }}
        />
      )}
      {showRegister && <HotelRegistrationModal open onClose={() => setShowRegister(false)} />}
    </section>
  );
};

export default Hero;

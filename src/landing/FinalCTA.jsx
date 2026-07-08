import { useState } from "react";
import SignInModal from "../auth/SignInModal";

const FinalCTA = () => {
  const [showSignIn, setShowSignIn] = useState(false);

  return (
    <section className="relative overflow-hidden px-4 py-28">
      <div className="absolute left-1/2 top-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00ff66]/5 blur-[120px]" />

      <div className="mx-auto max-w-4xl text-center">
        <h2 className="mb-6 text-4xl font-black leading-tight md:text-6xl">
          Ready to modernize your hotel dining?
        </h2>
        <p className="mb-10 text-lg leading-relaxed text-gray-400 md:text-xl">
          Super Admin, Owner, Manager, Service, Kitchen & Guest — explore the
          full Tablixy platform with live dummy data.
        </p>

        <div className="mb-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            onClick={() => setShowSignIn(true)}
            className="w-full rounded-xl bg-[#00ff66] px-10 py-5 font-extrabold text-[#05100a] shadow-xl shadow-[#00ff66]/10 transition-all hover:scale-[1.03] hover:bg-[#00e65c] sm:w-auto"
          >
            Open Demo Login
          </button>
          <a
            href="#features"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-10 py-5 font-extrabold text-white transition-all hover:bg-white/10 sm:w-auto"
          >
            See How It Works
          </a>
        </div>

        <p className="text-sm font-medium text-gray-500">
          Demo accounts · No database · Password: demo123
        </p>
      </div>

      {showSignIn && <SignInModal onClose={() => setShowSignIn(false)} />}
    </section>
  );
};

export default FinalCTA;

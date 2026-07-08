import { useState } from "react";
import { Link } from "react-router-dom";
import SignInModal from "../auth/SignInModal";
import HotelRegistrationModal from "../auth/HotelRegistrationModal";
import { HOTEL } from "../data/dummyData";

const Navbar = () => {
  const [showSignIn, setShowSignIn] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#05100a]/80 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00ff66]">
                <svg className="h-5 w-5 text-[#05100a]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 4h7v7H4zm0 9h7v7H4zm9-9h7v7h-7zm0 9h7v7h-7z" />
                </svg>
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">Tablixy</span>
            </Link>

            <div className="ml-12 hidden space-x-8 md:flex">
              <a href="#features" className="font-medium text-gray-300 hover:text-[#00ff66]">Features</a>
              <a href="#how-it-works" className="font-medium text-gray-300 hover:text-[#00ff66]">How It Works</a>
              <Link to="/demo" className="font-medium text-gray-300 hover:text-[#00ff66]">Demo Hub</Link>
              <Link to={`/menu/${HOTEL.hotelId}?table=4`} className="font-medium text-gray-300 hover:text-[#00ff66]">Guest Menu</Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setShowSignIn(true)} className="px-4 py-2 font-medium text-white hover:text-[#00ff66]">
              Login
            </button>
            <button
              onClick={() => setShowRegister(true)}
              className="rounded-lg bg-[#00ff66] px-5 py-2.5 font-bold text-[#05100a] hover:bg-[#00e65c]"
            >
              Register Hotel
            </button>
          </div>
        </div>
      </nav>

      {showSignIn && (
        <SignInModal
          onClose={() => setShowSignIn(false)}
          onRegister={() => { setShowSignIn(false); setShowRegister(true); }}
        />
      )}
      {showRegister && <HotelRegistrationModal open onClose={() => setShowRegister(false)} />}
    </>
  );
};

export default Navbar;

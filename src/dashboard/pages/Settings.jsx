import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { HOTEL } from "../../data/dummyData";
import { resetDemoData } from "../../data/store";

const Settings = () => {
  const navigate = useNavigate();
  const { logout, profile } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="max-w-lg">
      <h2 className="mb-1 text-2xl font-bold">Settings</h2>
      <p className="mb-6 text-sm text-white/45">Demo hotel profile & session</p>

      <div className="mb-6 space-y-3 rounded-2xl border border-white/5 bg-[#05100a] p-5">
        <div className="flex justify-between text-sm">
          <span className="text-white/45">Hotel</span>
          <span className="font-medium">{HOTEL.hotelName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/45">Hotel ID</span>
          <span className="font-mono text-[#00ff66]">{HOTEL.hotelId}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/45">Signed in as</span>
          <span className="font-medium">{profile?.email}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/45">Mode</span>
          <span className="font-medium text-[#00ff66]">Local dummy data</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => {
            resetDemoData();
            alert("Demo data reset");
          }}
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 font-semibold transition hover:bg-white/10"
        >
          Reset Demo Data
        </button>
        <button
          onClick={handleLogout}
          className="rounded-xl bg-red-500 px-5 py-3 font-semibold text-white transition hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Settings;

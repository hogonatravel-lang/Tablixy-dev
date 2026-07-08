import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Crown,
  Hotel,
  Users,
  ChefHat,
  X,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { DEMO_ACCOUNTS } from "../data/dummyData";
import { getRoleRedirect } from "../config/roles";
import { joinHotelAsStaff } from "../data/store";
import Input from "../components/ui/Input";
import { useFirebase } from "../config/env";
import Button from "../components/ui/Button";

const roles = [
  { key: "super_admin", label: "Super Admin", desc: "Platform control", icon: Shield, needsHotelId: false },
  { key: "owner", label: "Hotel Owner", desc: "Full hotel access", icon: Crown, needsHotelId: false },
  { key: "manager", label: "Manager", desc: "Daily operations", icon: Hotel, needsHotelId: true },
  { key: "service_staff", label: "Service Staff", desc: "Floor & delivery", icon: Users, needsHotelId: true },
  { key: "kitchen_staff", label: "Kitchen Staff", desc: "Order queue", icon: ChefHat, needsHotelId: true },
];

const needsJoin = (role) => ["manager", "service_staff", "kitchen_staff"].includes(role);

export default function SignInModal({ onClose, onRegister }) {
  const navigate = useNavigate();
  const { login, setSession, registerWithFirebase } = useAuth();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [hotelId, setHotelId] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  const pickRole = (key) => {
    const account = DEMO_ACCOUNTS[key];
    setRole(account?.role || key);
    setEmail(account?.email || "");
    setPassword("demo123");
    setName(account?.name || "");
    setHotelId(account?.hotelId || "");
    setIsJoining(false);
    setStep(2);
    setError("");
  };

  const handleAuth = async (e) => {
    e?.preventDefault();
    if (!role) return setError("Please select a role");
    setLoading(true);
    setError("");

    await new Promise((r) => setTimeout(r, 350));

    if (isJoining && needsJoin(role)) {
      let result;
      if (useFirebase()) {
        result = await registerWithFirebase({
          email,
          password,
          profile: { role, name, hotelId },
        });
        if (result.ok) {
          joinHotelAsStaff({ email, password, name, hotelId, role, uid: result.user.uid });
        }
      } else {
        result = joinHotelAsStaff({ email, password, name, hotelId, role });
        if (result.ok) {
          const session = { ...result.user };
          delete session.password;
          setSession(session);
        }
      }
      if (!result.ok) {
        setError(result.error);
        setLoading(false);
        return;
      }
      setLoading(false);
      onClose?.();
      navigate(getRoleRedirect(role, hotelId));
      return;
    }

    const result = await login({ email, password, role });
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
      return;
    }
    setLoading(false);
    onClose?.();
    navigate(getRoleRedirect(result.profile.role, result.profile.hotelId));
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(ellipse at top, rgba(0,255,102,0.12), transparent 50%), rgba(3,9,6,0.92)",
        backdropFilter: "blur(8px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#07140c] shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full p-2 text-white/50 hover:bg-white/10">
          <X size={18} />
        </button>

        <div className="p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00ff66]">
              <svg className="h-6 w-6 text-[#05100a]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 4h7v7H4zm0 9h7v7H4zm9-9h7v7h-7zm0 9h7v7h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold">Staff & Admin Login</h2>
              <p className="text-sm text-white/50">Guests order via QR — no login needed</p>
            </div>
          </div>

          {step === 1 && (
            <>
              <button
                onClick={() => { onClose?.(); onRegister?.(); }}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#00ff66]/40 bg-[#00ff66]/10 py-3 text-sm font-bold text-[#00ff66]"
              >
                <UserPlus size={16} /> New hotel? Register here
              </button>

              <h3 className="mb-3 font-semibold">Select your role</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.map((r) => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => pickRole(r.key)}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-[#00ff66]/40"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/40 text-[#00ff66]">
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{r.label}</div>
                        <div className="text-xs text-white/40">{r.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-[#00ff66]/20 bg-[#00ff66]/5 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#00ff66]">
                  <Sparkles size={14} /> Demo · password: demo123
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(DEMO_ACCOUNTS).filter((k) => k !== "guest").map((key) => (
                    <button key={key} type="button" onClick={() => pickRole(key)} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] capitalize text-white/70 hover:border-[#00ff66]/40">
                      {key.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <form onSubmit={handleAuth} className="space-y-3">
              <button type="button" onClick={() => setStep(1)} className="text-sm text-white/50 hover:text-white">← Back</button>
              <h3 className="font-semibold capitalize">{roles.find((r) => r.key === role)?.label}</h3>

              {needsJoin(role) && (
                <div className="flex gap-2 rounded-xl bg-white/5 p-1">
                  <button type="button" onClick={() => setIsJoining(false)} className={`flex-1 rounded-lg py-2 text-xs font-semibold ${!isJoining ? "bg-[#00ff66] text-black" : "text-white/50"}`}>Login</button>
                  <button type="button" onClick={() => setIsJoining(true)} className={`flex-1 rounded-lg py-2 text-xs font-semibold ${isJoining ? "bg-[#00ff66] text-black" : "text-white/50"}`}>Join Hotel</button>
                </div>
              )}

              {isJoining && needsJoin(role) && (
                <>
                  <Input label="Hotel ID" value={hotelId} onChange={(e) => setHotelId(e.target.value.toUpperCase())} placeholder="HTL-928374" />
                  <Input label="Your Name" value={name} onChange={(e) => setName(e.target.value)} />
                </>
              )}

              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "…" : isJoining ? "Join & Enter" : "Login"}
              </Button>
            </form>
          )}

          {error && <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
        </div>
      </div>
    </div>
  );
}

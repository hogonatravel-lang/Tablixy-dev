import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, Building2, Table2, Palette } from "lucide-react";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { registerHotel, registerOwner, joinHotelAsStaff } from "../data/store";
import { useAuth } from "./AuthContext";
import { useFirebase } from "../config/env";

const STEPS = [
  { n: 1, label: "Hotel Info", icon: Building2 },
  { n: 2, label: "Setup", icon: Table2 },
  { n: 3, label: "Branding", icon: Palette },
];

export default function HotelRegistrationModal({ open, onClose }) {
  const navigate = useNavigate();
  const { setSession, registerWithFirebase } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  const [form, setForm] = useState({
    hotelName: "",
    ownerName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    hotelType: "restaurant_only",
    tables: "6",
    rooms: "0",
    gst: "",
    upi: "",
    logo: "",
    primaryColor: "#00ff66",
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setLoading(true);
    setError("");
    await new Promise((r) => setTimeout(r, 500));

    const hotel = registerHotel(form);

    let ownerResult;
    if (useFirebase()) {
      ownerResult = await registerWithFirebase({
        email: form.email,
        password: form.password,
        profile: {
          role: "owner",
          name: form.ownerName,
          hotelId: hotel.hotelId,
        },
      });
    } else {
      ownerResult = registerOwner({
        email: form.email,
        password: form.password,
        name: form.ownerName,
        hotelId: hotel.hotelId,
      });
    }

    if (!ownerResult.ok) {
      setError(ownerResult.error);
      setLoading(false);
      return;
    }

    if (!useFirebase()) {
      const session = {
        uid: ownerResult.user.uid,
        email: form.email.trim().toLowerCase(),
        role: "owner",
        name: form.ownerName,
        hotelId: hotel.hotelId,
      };
      setSession(session);
    }
    setCreated(hotel);
    setStep(4);
    setLoading(false);
  };

  const close = () => {
    setStep(1);
    setCreated(null);
    setError("");
    onClose?.();
  };

  return (
    <Modal open={open} onClose={close} title={step === 4 ? undefined : "Register Your Hotel"} maxWidth="max-w-md">
      {step < 4 && (
        <div className="mb-6 flex gap-2">
          {STEPS.map((s) => (
            <div key={s.n} className="flex-1">
              <div
                className={`mb-1 h-1 rounded-full ${step >= s.n ? "bg-[#00ff66]" : "bg-white/10"}`}
              />
              <div className={`text-[10px] font-semibold ${step === s.n ? "text-[#00ff66]" : "text-white/35"}`}>
                Step {s.n}
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <p className="text-sm text-white/50">Basic hotel & owner details</p>
          <Input label="Hotel Name" value={form.hotelName} onChange={(e) => set("hotelName", e.target.value)} placeholder="Grand Palace Hotel" />
          <Input label="Owner Name" value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} placeholder="Your name" />
          <Input label="Email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <Input label="Password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} />
          <Input label="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <Input label="Address" value={form.address} onChange={(e) => set("address", e.target.value)} />
          <Button className="w-full" onClick={() => form.hotelName && form.email && setStep(2)}>
            Continue →
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <p className="text-sm text-white/50">Hotel type & capacity</p>
          <label className="block text-xs text-white/40">Hotel Type</label>
          <select
            value={form.hotelType}
            onChange={(e) => set("hotelType", e.target.value)}
            className="mb-3 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm"
          >
            <option value="restaurant_only">Restaurant Only</option>
            <option value="hotel_restaurant">Hotel + Restaurant</option>
            <option value="hotel_only">Hotel Only</option>
          </select>
          <Input label="Number of Tables" type="number" value={form.tables} onChange={(e) => set("tables", e.target.value)} />
          {form.hotelType !== "restaurant_only" && (
            <Input label="Number of Rooms" type="number" value={form.rooms} onChange={(e) => set("rooms", e.target.value)} />
          )}
          <Input label="GST (optional)" value={form.gst} onChange={(e) => set("gst", e.target.value)} />
          <Input label="UPI (optional)" value={form.upi} onChange={(e) => set("upi", e.target.value)} />
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setStep(1)}>Back</Button>
            <Button className="flex-1" onClick={() => setStep(3)}>Continue →</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <p className="text-sm text-white/50">Logo & theme — applied to guest menu</p>
          <Input label="Logo URL (optional)" value={form.logo} onChange={(e) => set("logo", e.target.value)} placeholder="https://..." />
          <div>
            <label className="mb-1.5 block text-xs text-white/40">Primary Color</label>
            <input type="color" value={form.primaryColor} onChange={(e) => set("primaryColor", e.target.value)} className="h-10 w-full cursor-pointer rounded" />
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            Your hotel starts as <strong>UNVERIFIED</strong>. You can set up menu & staff now. QR codes activate after admin approval (1 working day).
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setStep(2)}>Back</Button>
            <Button className="flex-1" onClick={submit} disabled={loading}>
              {loading ? "Creating…" : "Create Hotel"}
            </Button>
          </div>
        </div>
      )}

      {step === 4 && created && (
        <div className="py-4 text-center">
          <CheckCircle className="mx-auto mb-4 text-[#00ff66]" size={56} />
          <h3 className="mb-2 text-2xl font-bold">Registration Successful!</h3>
          <p className="mb-1 text-white/60">{created.hotelName}</p>
          <p className="mb-6 font-mono text-lg text-[#00ff66]">{created.hotelId}</p>
          <p className="mb-6 text-sm text-white/45">
            Share this Hotel ID with your managers & staff so they can join.
          </p>
          <Button
            className="w-full"
            onClick={() => {
              close();
              navigate("/owner");
            }}
          >
            Go to Owner Dashboard →
          </Button>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
    </Modal>
  );
}

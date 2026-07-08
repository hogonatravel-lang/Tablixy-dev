import { Link } from "react-router-dom";
import { HOTEL, PENDING_HOTEL, DEMO_ACCOUNTS } from "../data/dummyData";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

const demos = [
  { label: "Super Admin", path: "/admin", email: DEMO_ACCOUNTS.super_admin.email, color: "border-purple-500/30" },
  { label: "Owner (Verified)", path: "/owner", email: DEMO_ACCOUNTS.owner.email, color: "border-[#00ff66]/30" },
  { label: "Owner (Unverified)", path: "/owner", email: DEMO_ACCOUNTS.owner_pending.email, color: "border-amber-500/30" },
  { label: "Manager", path: "/manager", email: DEMO_ACCOUNTS.manager.email, color: "border-blue-500/30" },
  { label: "Service Staff", path: "/service", email: DEMO_ACCOUNTS.service_staff.email, color: "border-sky-500/30" },
  { label: "Kitchen", path: "/kitchen", email: DEMO_ACCOUNTS.kitchen_staff.email, color: "border-orange-500/30" },
];

export default function DemoHub() {
  return (
    <div className="min-h-screen bg-[#05100a] px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm text-white/45 hover:text-[#00ff66]">← Home</Link>
        <h1 className="mt-4 text-3xl font-extrabold">Tablixy Demo Hub</h1>
        <p className="mt-2 text-white/50">Explore every role. Password for all: <strong className="text-white">demo123</strong></p>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Staff & Admin (login required)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {demos.map((d) => (
            <Card key={d.label}>
              <div className={`mb-2 text-sm font-bold ${d.color} border-l-2 pl-2`}>{d.label}</div>
              <div className="mb-3 font-mono text-xs text-white/40">{d.email}</div>
              <Link to="/">
                <Button variant="secondary" className="w-full text-xs" onClick={() => {}}>
                  Login via Home → {d.label}
                </Button>
              </Link>
            </Card>
          ))}
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Room QR (in-room services)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <div className="mb-1 font-semibold text-[#00ff66]">Room 205 — Services</div>
            <p className="mb-3 text-xs text-white/45">Cleaning, food, supplies — no booking</p>
            <Link to={`/room/${HOTEL.hotelId}?room=205`}>
              <Button className="w-full">Open Room Services</Button>
            </Link>
          </Card>
          <Card>
            <div className="mb-1 font-semibold text-sky-400">Room Food Order</div>
            <p className="mb-3 text-xs text-white/45">Order from menu — deliver to room</p>
            <Link to={`/menu/${HOTEL.hotelId}?room=205`}>
              <Button variant="secondary" className="w-full">Room Menu</Button>
            </Link>
          </Card>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Guests (mobile QR — no login)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <div className="mb-1 font-semibold text-[#00ff66]">Verified Hotel Menu</div>
            <p className="mb-3 text-xs text-white/45">{HOTEL.hotelName}</p>
            <Link to={`/menu/${HOTEL.hotelId}?table=4`}>
              <Button className="w-full">Open Guest Menu</Button>
            </Link>
          </Card>
          <Card>
            <div className="mb-1 font-semibold text-amber-400">Unverified (Blocked)</div>
            <p className="mb-3 text-xs text-white/45">{PENDING_HOTEL.hotelName}</p>
            <Link to={`/menu/${PENDING_HOTEL.hotelId}?table=1`}>
              <Button variant="secondary" className="w-full">Preview Block Screen</Button>
            </Link>
          </Card>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Public Pages</h2>
        <div className="flex flex-wrap gap-2">
          <Link to={`/hotel/${HOTEL.hotelId}`}><Button variant="secondary">Verified Public Page</Button></Link>
          <Link to={`/hotel/${PENDING_HOTEL.hotelId}`}><Button variant="secondary">Unverified (hidden)</Button></Link>
        </div>

        <div className="mt-10 rounded-2xl border border-[#00ff66]/20 bg-[#00ff66]/5 p-5 text-sm text-white/60">
          <strong className="text-[#00ff66]">New hotel?</strong> Use Register on the homepage — 3 steps, then land on Owner Dashboard with your Hotel ID.
        </div>
      </div>
    </div>
  );
}

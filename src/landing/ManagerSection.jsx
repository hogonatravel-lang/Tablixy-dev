import { useState } from "react";
import {
  ArrowRight,
  Check,
  ListTodo,
  BarChart3,
  CookingPot,
  Wallet,
} from "lucide-react";
import SignInModal from "../auth/SignInModal";

const managerFeatures = [
  {
    icon: ListTodo,
    title: "Menu Management",
    desc: "Update prices, hide out-of-stock items, and add specials instantly across all tables.",
  },
  {
    icon: BarChart3,
    title: "Live Floor View",
    desc: "See active tables, open orders, and revenue streams in real time from one screen.",
  },
  {
    icon: CookingPot,
    title: "Kitchen Ready",
    desc: "Orders land with staff instantly — status updates from new to ready keep service flowing.",
  },
  {
    icon: Wallet,
    title: "Payment Tracking",
    desc: "Know which tables have paid and which are still open. Fewer walk-outs, clearer books.",
  },
];

const ManagerSection = () => {
  const [showSignIn, setShowSignIn] = useState(false);

  return (
    <section id="how-it-works" className="bg-[#05100a] px-4 py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-16 lg:flex-row lg:gap-20">
        <div className="lg:w-1/2">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-[#00ff66]">
            For Managers
          </h3>
          <h2 className="mb-6 text-4xl font-extrabold leading-tight md:text-5xl">
            Control the floor from anywhere
          </h2>
          <p className="mb-8 text-lg leading-relaxed text-gray-400">
            Update menus in seconds, track every order, and understand your
            guests — without waiting on paper tickets.
          </p>

          <ul className="mb-10 space-y-4">
            {[
              "Cut order errors with digital tickets",
              "Speed table turnover with QR ordering",
              "Staff check-in and live order status",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 font-medium text-white">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00ff66]/10">
                  <Check className="h-4 w-4 text-[#00ff66]" />
                </div>
                {item}
              </li>
            ))}
          </ul>

          <button
            onClick={() => setShowSignIn(true)}
            className="group flex items-center gap-2 rounded-xl border border-white/10 bg-[#0c1d12] px-8 py-4 font-bold text-white transition-all hover:bg-[#122b1b]"
          >
            Open Manager Demo
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:w-1/2">
          {managerFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/5 bg-[#0c1d12] p-7 transition-all hover:border-[#00ff66]/30"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-black/20 text-[#00ff66]">
                  <Icon className="h-6 w-6" />
                </div>
                <h4 className="mb-3 text-xl font-bold">{feature.title}</h4>
                <p className="text-sm leading-relaxed text-gray-500">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {showSignIn && <SignInModal onClose={() => setShowSignIn(false)} />}
    </section>
  );
};

export default ManagerSection;

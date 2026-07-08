import React from "react";
import { QrCode, Utensils, ShoppingBag, CreditCard, ThumbsUp } from "lucide-react";

const steps = [
  {
    icon: QrCode,
    title: "Scan QR",
    desc: "Instant access via camera — no app needed.",
  },
  {
    icon: Utensils,
    title: "View Menu",
    desc: "Visual menu with photos, veg tags & courses.",
  },
  {
    icon: ShoppingBag,
    title: "Order",
    desc: "Straight to staff & kitchen. Fewer errors.",
  },
  {
    icon: CreditCard,
    title: "Pay",
    desc: "Pay online or settle at the counter.",
  },
  {
    icon: ThumbsUp,
    title: "Feedback",
    desc: "Rate the meal before you leave the table.",
  },
];

const GuestExperience = () => {
  return (
    <section
      id="features"
      className="bg-gradient-to-b from-transparent to-[#040e09] px-4 py-24"
    >
      <div className="mx-auto mb-16 max-w-7xl text-center">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-[#00ff66]">
          The Guest Experience
        </h3>
        <h2 className="mb-6 text-4xl font-extrabold md:text-5xl">
          Effortless for your guests
        </h2>
        <p className="mx-auto max-w-2xl text-lg text-gray-400">
          No apps to download. No waiting for a paper menu. Just scan, order,
          and enjoy.
        </p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="group relative flex flex-col items-center rounded-2xl border border-white/5 bg-[#0c1d12] p-8 text-center transition-all hover:-translate-y-1 hover:bg-[#122b1b]"
            >
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/5 bg-black/30 text-[#00ff66] transition-transform group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </div>
              <div className="mb-2 text-xs font-bold text-white/25">
                0{idx + 1}
              </div>
              <h4 className="mb-3 text-xl font-bold">{step.title}</h4>
              <p className="text-sm leading-relaxed text-gray-500">{step.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default GuestExperience;

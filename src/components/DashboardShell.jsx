export default function DashboardShell({ nav, activeTab, onTabChange, topbar, children }) {
  return (
    <div className="flex min-h-screen bg-[#0b1a10] text-white">
      <aside className="hidden w-60 shrink-0 flex-col gap-1 border-r border-white/5 bg-[#05100a] p-4 md:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00ff66]">
            <svg className="h-4 w-4 text-[#05100a]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 4h7v7H4zm0 9h7v7H4zm9-9h7v7h-7zm0 9h7v7h-7z" />
            </svg>
          </div>
          <span className="text-lg font-extrabold text-[#00ff66]">Tablixy</span>
        </div>
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => onTabChange(item.key)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                activeTab === item.key
                  ? "bg-[#00ff66] font-semibold text-[#05100a]"
                  : "text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </aside>

      <div className="flex-1 overflow-auto p-4 pb-24 md:pb-4">
        {topbar}
        {children}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-white/10 bg-[#05100a] p-2 md:hidden">
        {nav.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => onTabChange(item.key)}
              className={`rounded-lg p-2 ${
                activeTab === item.key ? "text-[#00ff66]" : "text-white/50"
              }`}
            >
              <Icon size={22} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}

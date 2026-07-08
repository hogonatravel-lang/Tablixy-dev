export default function Button({
  children,
  variant = "primary",
  className = "",
  style,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition disabled:opacity-50";
  const variants = {
    primary: "bg-[#00ff66] text-[#05100a] hover:bg-[#00e65c]",
    secondary: "border border-white/15 bg-white/5 text-white hover:bg-white/10",
    danger: "bg-red-500 text-white hover:bg-red-600",
    ghost: "text-white/70 hover:bg-white/10",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} style={style} {...props}>
      {children}
    </button>
  );
}

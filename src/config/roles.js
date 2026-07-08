export const ROLE_HOME = {
  super_admin: "/admin",
  owner: "/owner",
  manager: "/manager",
  service_staff: "/service",
  kitchen_staff: "/kitchen",
  guest: "/",
};

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  owner: "Hotel Owner",
  manager: "Manager",
  service_staff: "Service Staff",
  kitchen_staff: "Kitchen Staff",
  guest: "Guest",
};

export const STATUS_COLORS = {
  placed: "bg-sky-400/20 text-sky-300",
  accepted: "bg-blue-400/20 text-blue-300",
  preparing: "bg-amber-400/20 text-amber-300",
  ready: "bg-[#00ff66]/20 text-[#00ff66]",
  delivered: "bg-purple-400/20 text-purple-300",
  paid: "bg-emerald-400/20 text-emerald-300",
  VERIFIED: "bg-[#00ff66]/20 text-[#00ff66]",
  UNVERIFIED: "bg-amber-400/20 text-amber-300",
  REJECTED: "bg-red-400/20 text-red-300",
  ACTIVE: "bg-[#00ff66]/20 text-[#00ff66]",
  PENDING: "bg-amber-400/20 text-amber-300",
  SUSPENDED: "bg-red-400/20 text-red-300",
};

export const getRoleRedirect = (role, hotelId = "HTL-928374") => {
  if (role === "guest") return `/menu/${hotelId}?table=4`;
  return ROLE_HOME[role] || "/";
};

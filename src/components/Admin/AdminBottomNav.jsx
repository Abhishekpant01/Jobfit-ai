import { NavLink } from "react-router-dom";
import { ClipboardList, LayoutDashboard, UserRound, PackagePlus } from "lucide-react";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/delivery", label: "Products", icon: PackagePlus },
  { to: "/admin/profile", label: "Profile", icon: UserRound },
];

const AdminBottomNav = () => (
  <>
    <nav
      aria-label="Admin navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(15,23,42,0.08)] lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-3xl grid-cols-4">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors sm:text-xs ${
                isActive ? "text-[#174b3b]" : "text-slate-500 hover:text-[#174b3b]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`flex size-9 items-center justify-center rounded-xl ${isActive ? "bg-emerald-50" : ""}`}>
                  <Icon size={20} strokeWidth={isActive ? 2.3 : 1.9} />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>

    <aside className="sticky top-0 hidden h-[calc(100vh-4.5rem)] w-56 shrink-0 border-r border-slate-200 bg-white px-3 py-6 lg:block">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        Admin menu
      </p>
      <nav aria-label="Admin navigation" className="space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-emerald-50 text-[#174b3b]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#174b3b]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  </>
);

export default AdminBottomNav;

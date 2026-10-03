import { Home, LayoutGrid, Package, User } from "lucide-react";
import { Link } from "react-router-dom";

const BottomNav = ({ active = "home" }) => {
  const items = [
    { key: "home", label: "Home", icon: Home, href: "/" },
    { key: "categories", label: "Categories", icon: LayoutGrid, href: "/categories" },
    { key: "orders", label: "My Orders", icon: Package, href: "/orders" },
    { key: "profile", label: "Profile", icon: User, href: "/profile" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-emerald-100 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(20,60,40,0.08)] backdrop-blur md:hidden">
      <div className="grid h-16 grid-cols-4">
        {items.map(({ key, label, icon: Icon, href }) => {
          const isActive = active === key;
          return (
            <Link
              key={key}
              to={href}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-0.5 text-[10px] font-medium leading-tight transition-colors active:bg-emerald-50 ${
                isActive
                  ? "text-emerald-800"
                  : "text-stone-500 hover:text-emerald-700"
              }`}
            >
              <div className={`flex size-9 items-center justify-center rounded-xl ${isActive ? "bg-emerald-50" : ""}`}>
                <Icon size={21} strokeWidth={isActive ? 2.3 : 1.9} />
              </div>
              <span className={`max-w-full whitespace-nowrap px-1 ${isActive ? "font-semibold" : ""}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
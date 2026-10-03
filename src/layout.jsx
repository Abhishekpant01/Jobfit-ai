import { Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import Footer from "./components/Footer";
import BottomNav from "./components/BottomNav";
import Navbar from "./components/Navbar";

const Layout = () => {
  const { pathname } = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const active =
    pathname.startsWith("/explore") || pathname.startsWith("/categories")
      ? "explore"
      : pathname.startsWith("/cart")
      ? "cart"
      : pathname.startsWith("/orders")
      ? "orders"
      : pathname.startsWith("/profile")
      ? "profile"
      : "home";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">


      <main className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Navbar
          compact={pathname !== "/"}
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <Outlet context={{ searchTerm }} />
      </main>

      <Footer />
      <BottomNav active={active} />
    </div>
  );
};

export default Layout;
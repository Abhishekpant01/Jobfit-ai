import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import AdminBottomNav from "./AdminBottomNav";
import {
  ADMIN_ORDERS_KEY,
  ADMIN_PRODUCTS_KEY,
  ADMIN_PROFILE_KEY,
  readStoredValue,
} from "../../utils/adminStorage";

const AdminLayout = () => {
  const navigate = useNavigate();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [orders, setOrders] = useState(() =>
    readStoredValue(ADMIN_ORDERS_KEY, []),
  );
  const [products, setProducts] = useState(() =>
    readStoredValue(ADMIN_PRODUCTS_KEY, []),
  );
  const [profile, setProfile] = useState(() =>
    readStoredValue(ADMIN_PROFILE_KEY, {
      name: "QuickKart Admin",
      email: "admin@quickkart.in",
      phone: "",
      location: "",
    }),
  );

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-slate-900">
      <header className="border-b border-emerald-950/10 bg-[linear-gradient(110deg,_#123e32,_#1c5945_60%,_#267052)] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <div>
              <p className="font-bold">QuickKart <span className="font-medium text-emerald-100">/ Admin</span></p>
              <p className="mt-0.5 text-xs text-emerald-100/80">{profile.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-50 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Exit admin</span>
          </button>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100vh-8rem)] max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-8">
        <Outlet context={{
          orders,
          setOrders,
          products,
          setProducts,
          profile,
          setProfile,
        }} />
      </main>
      <AdminBottomNav />
      {confirmSignOut && (
        <section role="alertdialog" aria-labelledby="signout-title" className="fixed inset-x-4 bottom-24 z-[80] mx-auto max-w-md border border-slate-200 bg-white p-4 shadow-[0_12px_40px_rgba(15,23,42,0.2)] md:inset-x-auto md:bottom-6 md:right-6">
            <h2 id="signout-title" className="text-sm font-bold text-slate-900">Sign out of admin?</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Are you sure you want to sign out?</p>
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmSignOut(false)} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Stay
              </button>
              <button type="button" onClick={() => navigate("/login")} className="rounded-md bg-[#174b3b] px-3 py-2 text-sm font-semibold text-white hover:bg-[#10392d]">
                Sign out
              </button>
            </div>
          </section>
      )}
    </div>
  );
};

export default AdminLayout;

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
      <header className="border-b border-[#10392d] bg-[#174b3b] text-white">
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
      <div className="mx-auto flex w-full max-w-7xl items-stretch">
        <AdminBottomNav />
        <main className="min-h-[calc(100vh-4rem)] min-w-0 flex-1 px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-8">
          <Outlet context={{
            orders,
            setOrders,
            products,
            setProducts,
            profile,
            setProfile,
          }} />
        </main>
      </div>
      {confirmSignOut && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/35 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.25)]"
          >
            <h2 id="signout-title" className="text-base font-bold text-slate-900">Sign out of admin?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Are you sure you want to sign out?</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmSignOut(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Stay
              </button>
              <button type="button" onClick={() => navigate("/login")} className="rounded-lg bg-[#174b3b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#10392d]">
                Sign out
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;

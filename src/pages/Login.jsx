import { Link } from "react-router-dom";
import { Shield, UserRound } from "lucide-react";

const Login = () => (
  <section className="mx-auto flex min-h-[55vh] w-full max-w-lg flex-col justify-center px-4 py-12">
    <div className="mb-8 text-center">
      <p className="text-sm font-semibold text-emerald-700">Welcome to QuickKart</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Choose your account
      </h1>
    </div>

    <div className="grid gap-4 sm:grid-cols-2">
      <Link
        to="/"
        className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <UserRound size={24} />
        </span>
        <span className="text-lg font-semibold text-slate-900">User</span>
      </Link>

      <Link
        to="/admin"
        className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-slate-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <Shield size={24} />
        </span>
        <span className="text-lg font-semibold text-slate-900">Admin</span>
      </Link>
    </div>
  </section>
);

export default Login;

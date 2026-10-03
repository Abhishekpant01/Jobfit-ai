import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import Home from "./home";

const CategoriesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const updateSearch = (value) => {
    setSearch(value);
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  return (
    <div className="min-h-full bg-[linear-gradient(180deg,_#e5f4e8_0%,_#f3f9f4_150px,_#f8fafc_320px)]">
      <div className="mx-auto w-full max-w-7xl px-3 pb-2 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <Link
          to="/"
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 transition hover:bg-white/70 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <label className="relative block">
          <Search
            size={19}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
            className="w-full rounded-xl border border-slate-200 bg-white/95 py-3 pl-11 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
          />
        </label>
      </div>
      <Home searchTerm={search} />
    </div>
  );
};

export default CategoriesPage;

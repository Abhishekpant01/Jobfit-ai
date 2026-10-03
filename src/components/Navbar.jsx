import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Search, ShoppingCart, User } from "lucide-react";
import Category from "./Categoryslide";
import Ads from "./ads";

const placeholders = [
  "Grocery",
  "Fruits",
  "Vegetables",
  "Snacks",
  "Dairy",
  "Beverages",
  "Bakery",
  "Chocolates",
  "Ice Cream",
  "Atta & Rice",
  "Masala & Oils",
];

const useTypewriter = (words, typingSpeed = 90, deletingSpeed = 40, pause = 1200) => {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = words[index];
    const speed = isDeleting ? deletingSpeed : typingSpeed;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        const next = current.slice(0, text.length + 1);
        setText(next);
        if (next === current) {
          setTimeout(() => setIsDeleting(true), pause);
        }
      } else {
        const next = current.slice(0, text.length - 1);
        setText(next);
        if (next === "") {
          setIsDeleting(false);
          setIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [text, isDeleting, index, words, typingSpeed, deletingSpeed, pause]);

  return text;
};

const Navbar = ({ compact = false, searchValue = "", onSearchChange = () => {} }) => {
  const typed = useTypewriter(placeholders);
  const navigate = useNavigate();

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) navigate(`/categories?search=${encodeURIComponent(query)}`);
  };

  return (
    <div className={compact ? "border-b border-slate-200 bg-white" : "bg-[linear-gradient(180deg,_#c6e5cc_0%,_#d9eddd_38%,_#edf6ef_72%,_#f8fafc_100%)]"}>
      <nav className="sticky top-0 z-50 bg-transparent backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* TOP ROW */}
        <div className="flex h-16 items-center gap-3">
          <Link to="/" className="flex-shrink-0 text-2xl font-bold text-green-700">
            QuickKart
          </Link>

          <button className="hidden items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-white/60 md:flex">
            <MapPin size={20} className="text-green-600" />
            <div>
              <p className="text-xs text-gray-500">Deliver to</p>
              <p className="max-w-[130px] truncate text-sm font-semibold">
                Your Location
              </p>
            </div>
          </button>

          {/* Search (desktop) */}
          {!compact && (
            <form onSubmit={submitSearch} role="search" className="relative hidden flex-1 md:block">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={`Search for ${typed}...`}
                aria-label="Search products and categories"
                className="w-full rounded-lg bg-white py-2.5 pl-10 pr-4 text-sm outline-none shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </form>
          )}

          <div className="flex-1 md:hidden" />

          <Link to="/login" className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-95">
            <User size={18} className="text-green-600" />
            <span>Login</span>
          </Link>

          <Link aria-label="Open cart" to="/cart" className="rounded-lg border border-gray-200 bg-white p-2 shadow-sm transition hover:bg-gray-50 active:scale-95">
            <ShoppingCart size={20} className="text-gray-700" />
          </Link>
        </div>

        {/* Search (mobile) */}
        {!compact && (
          <form onSubmit={submitSearch} role="search" className="relative pb-3 md:hidden">
            <Search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              style={{ top: "calc(50% - 6px)" }}
            />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={`Search for ${typed}...`}
              aria-label="Search products and categories"
              className="w-full rounded-lg bg-white py-2.5 pl-10 pr-4 text-sm outline-none shadow-sm focus:ring-2 focus:ring-green-500"
            />
          </form>
        )}

        </div>
      </nav>
      {!compact && (
        <>
          <Category />
          <Ads />
          <svg
            aria-hidden="true"
            className="block h-4 w-full drop-shadow-[0_4px_3px_rgba(15,23,42,0.18)]"
            preserveAspectRatio="none"
            viewBox="0 0 24 14"
          >
            <defs>
              <pattern id="header-zigzag" width="24" height="14" patternUnits="userSpaceOnUse">
                <path
                  d="M0 2 C4 2 8 12 12 12 C16 12 20 2 24 2"
                  fill="none"
                  stroke="#86ad8d"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </pattern>
            </defs>
            <rect width="100%" height="14" fill="url(#header-zigzag)" />
          </svg>
        </>
      )}
    </div>
  );
};

export default Navbar;
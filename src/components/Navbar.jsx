import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { MapPin, Search, ShoppingCart, User, X } from "lucide-react";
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
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) navigate(`/explore?search=${encodeURIComponent(query)}`);
  };

  const requestCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Location access is not supported by this browser.");
      return;
    }

    setIsLocating(true);
    setLocationMessage("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setLocationMessage("Your current location is ready to use.");
        setIsLocating(false);
      },
      (error) => {
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was blocked. Allow it in your browser settings to continue."
            : error.code === error.TIMEOUT
              ? "Location request timed out. Please try again."
              : "Could not detect your location. Please try again.",
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  return (
    <div className="border-b border-emerald-100 bg-[linear-gradient(180deg,_#d5edd9_0%,_#e9f5eb_55%,_#f7fbf8_100%)]">
      <nav className="sticky top-0 z-50 bg-transparent backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* TOP ROW */}
        <div className="flex min-h-16 items-center gap-3 lg:gap-4">
          <Link to="/" className="flex-shrink-0 text-2xl font-bold text-green-700">
            QuickKart
          </Link>

          {!compact && (
            <button
              type="button"
              onClick={() => {
                setLocationMessage("");
                setLocationDialogOpen(true);
              }}
              className="hidden shrink-0 items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-white/60 lg:flex"
            >
              <MapPin size={20} className="text-green-700" />
              <span className="max-w-28">
                <span className="block text-xs text-gray-500">Deliver to</span>
                <span className="block truncate text-sm font-semibold">
                  {location ? "Current location" : "Choose location"}
                </span>
              </span>
            </button>
          )}

          {/* Search (desktop) */}
          {!compact && (
            <form onSubmit={submitSearch} role="search" className="relative hidden min-w-40 flex-1 md:block lg:ml-2">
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

          {!compact && (
            <div className="hidden shrink-0 items-center gap-5 lg:ml-3 lg:flex xl:gap-6">
              <NavLink to="/" end className={({ isActive }) => `text-sm font-semibold transition hover:text-emerald-800 ${isActive ? "text-emerald-900" : "text-slate-600"}`}>
                Home
              </NavLink>
              <NavLink to="/explore" className={({ isActive }) => `text-sm font-semibold transition hover:text-emerald-800 ${isActive ? "text-emerald-900" : "text-slate-600"}`}>
                Explore
              </NavLink>
            </div>
          )}

          {!compact && <div className="flex-1 md:hidden" />}

          {compact && (
            <div className="ml-auto hidden shrink-0 items-center gap-7 lg:flex xl:gap-9">
              <NavLink to="/" end className={({ isActive }) => `text-sm font-semibold transition hover:text-emerald-800 ${isActive ? "text-emerald-900" : "text-slate-600"}`}>Home</NavLink>
              <NavLink to="/explore" className={({ isActive }) => `text-sm font-semibold transition hover:text-emerald-800 ${isActive ? "text-emerald-900" : "text-slate-600"}`}>Explore</NavLink>
              <NavLink to="/orders" className={({ isActive }) => `text-sm font-semibold transition hover:text-emerald-800 ${isActive ? "text-emerald-900" : "text-slate-600"}`}>Orders</NavLink>
            </div>
          )}

          <div className={`flex shrink-0 items-center gap-2 ${compact ? "ml-auto lg:ml-8" : "ml-2 lg:ml-6"}`}>
            <Link to="/login" className="flex shrink-0 items-center gap-2 rounded-lg border border-emerald-900/10 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-emerald-50 active:scale-95">
              <User size={18} className="text-green-600" />
              <span>Login</span>
            </Link>

            <Link aria-label="Open cart" to="/cart" className="flex shrink-0 items-center gap-2 rounded-lg border border-emerald-900/10 bg-white p-2 shadow-sm transition hover:bg-emerald-50 active:scale-95">
              <ShoppingCart size={20} className="text-gray-700" />
              <span className="hidden text-sm font-medium text-gray-700 xl:inline">Cart</span>
            </Link>
          </div>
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
      {locationDialogOpen && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-dialog-title"
            className="w-full max-w-sm rounded-2xl border border-emerald-100 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.24)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                  <MapPin size={21} />
                </span>
                <div>
                  <h2 id="location-dialog-title" className="font-bold text-slate-900">Set delivery location</h2>
                  <p className="mt-0.5 text-xs text-slate-500">Use your device location for delivery</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close location dialog"
                onClick={() => setLocationDialogOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            {location && (
              <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                Location detected: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </p>
            )}
            {locationMessage && (
              <p role="status" className="mt-4 text-sm text-slate-600">{locationMessage}</p>
            )}
            <button
              type="button"
              disabled={isLocating}
              onClick={requestCurrentLocation}
              className="mt-5 w-full rounded-lg bg-[#174b3b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#10392d] disabled:cursor-wait disabled:opacity-70"
            >
              {isLocating ? "Finding your location..." : "Use current location"}
            </button>
            <p className="mt-3 text-center text-[11px] text-slate-400">
              Your browser will ask for location permission.
            </p>
          </section>
        </div>
      )}
    </div>
  );
};

export default Navbar;
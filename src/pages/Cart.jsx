import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Minus, Plus, Trash2 } from "lucide-react";
import Toast from "../components/Toast";
import {
  ADMIN_ORDERS_KEY,
  CART_KEY,
  CUSTOMER_ORDERS_KEY,
  CUSTOMER_PROFILE_KEY,
  WISHLIST_KEY,
  readStoredValue,
  writeStoredValue,
} from "../utils/adminStorage";

const Cart = () => {
  const [cart, setCart] = useState(() => readStoredValue(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() =>
    readStoredValue(WISHLIST_KEY, []),
  );
  const [profile] = useState(() =>
    readStoredValue(CUSTOMER_PROFILE_KEY, {
      name: "",
      phone: "",
      email: "",
      location: "",
    }),
  );
  const [customer, setCustomer] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.location);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [toast, setToast] = useState("");
  const [storageError, setStorageError] = useState("");
  const closeToast = useCallback(() => setToast(""), []);
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  );

  useEffect(() => {
    const refreshCart = () => setCart(readStoredValue(CART_KEY, []));
    window.addEventListener("storage", refreshCart);
    return () => window.removeEventListener("storage", refreshCart);
  }, []);

  const saveCart = (nextCart) => {
    try {
      writeStoredValue(CART_KEY, nextCart);
      setCart(nextCart);
      setStorageError("");
    } catch {
      setStorageError("Could not update your cart in browser storage.");
    }
  };

  const saveWishlist = (nextWishlist) => {
    try {
      writeStoredValue(WISHLIST_KEY, nextWishlist);
      setWishlist(nextWishlist);
      setStorageError("");
    } catch {
      setStorageError("Could not update your wishlist in browser storage.");
    }
  };

  const saveForLater = (product) => {
    const nextWishlist = wishlist.some((item) => item.id === product.id)
      ? wishlist
      : [...wishlist, product];

    try {
      writeStoredValue(WISHLIST_KEY, nextWishlist);
      const nextCart = cart.filter((item) => item.id !== product.id);
      writeStoredValue(CART_KEY, nextCart);
      setWishlist(nextWishlist);
      setCart(nextCart);
      setStorageError("");
    } catch {
      setStorageError("Could not save this item for later. Please try again.");
    }
  };

  const moveToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    const nextCart = existingItem
      ? cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      : [...cart, { ...product, quantity: 1 }];

    const nextWishlist = wishlist.filter((item) => item.id !== product.id);
    try {
      writeStoredValue(CART_KEY, nextCart);
      writeStoredValue(WISHLIST_KEY, nextWishlist);
      setCart(nextCart);
      setWishlist(nextWishlist);
      setStorageError("");
    } catch {
      setStorageError("Could not move this item to your cart. Please try again.");
    }
  };

  const changeQuantity = (productId, amount) => {
    saveCart(
      cart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleCheckout = (event) => {
    event.preventDefault();
    if (!cart.length) return;

    const order = {
      id: `QK-${Date.now().toString().slice(-7)}`,
      customer: customer.trim(),
      phone: phone.trim(),
      address: address.trim(),
      source: "QuickKart website",
      items: cart.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: Number(item.price),
        costPrice: Number(item.costPrice ?? 0),
      })),
      amount: total,
      paymentMethod,
      status: "received",
      paymentStatus: "awaiting-integration",
      seen: false,
      createdAt: new Date().toISOString(),
    };

    try {
      const customerOrders = readStoredValue(CUSTOMER_ORDERS_KEY, []);
      const adminOrders = readStoredValue(ADMIN_ORDERS_KEY, []);
      writeStoredValue(CUSTOMER_ORDERS_KEY, [order, ...customerOrders]);
      writeStoredValue(ADMIN_ORDERS_KEY, [order, ...adminOrders]);
      writeStoredValue(CART_KEY, []);
      setCart([]);
      setStorageError("");
      window.dispatchEvent(new Event("quickkart-orders-updated"));
      setToast(`${paymentMethod} payment is not connected yet. Demo order saved; no money was charged.`);
    } catch {
      setStorageError("Could not place the demo order. Please try again.");
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      <header className="mb-7 border-b border-slate-200 pb-5">
        <Link to="/categories" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-800">
          <ArrowLeft size={17} /> Continue shopping
        </Link>
        <p className="text-sm text-slate-500">Your selected items</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Your cart</h1>
      </header>

      {storageError && <p role="alert" className="mb-5 text-sm text-red-700">{storageError}</p>}

      {cart.length === 0 ? (
        <div className="border-y border-slate-200 py-12 text-center">
          <p className="text-slate-700">Your cart is empty.</p>
          <Link to="/categories" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline underline-offset-4">
            Browse categories
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {cart.map((item) => (
              <article key={item.id} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] gap-3 py-4">
                <img src={item.image} alt="" className="size-16 shrink-0 rounded-xl object-contain sm:size-24" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.category}</p>
                  <p className="mt-2 text-sm font-bold text-slate-900">₹{item.price}</p>
                </div>
                <p className="shrink-0 pt-1 text-sm font-semibold text-slate-800">₹{Number(item.price) * item.quantity}</p>
                <div className="col-start-2 col-span-2 mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <div className="inline-flex items-center border border-slate-300">
                      <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)} className="p-2 hover:bg-slate-100">
                        <Minus size={14} />
                      </button>
                      <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                      <button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)} className="p-2 hover:bg-slate-100">
                        <Plus size={14} />
                      </button>
                    </div>
                    <button type="button" onClick={() => saveCart(cart.filter((cartItem) => cartItem.id !== item.id))} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700">
                      <Trash2 size={14} /> Remove
                    </button>
                    <button type="button" onClick={() => saveForLater(item)} className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-700">
                      <Heart size={14} /> Save for later
                    </button>
                </div>
              </article>
            ))}
          </div>

          <form onSubmit={handleCheckout} className="h-fit border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">Delivery details</h2>
            <label className="mt-4 block text-sm font-medium text-slate-700">
              Name
              <input required value={customer} onChange={(event) => setCustomer(event.target.value)} className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700" />
            </label>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Phone
              <input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700" />
            </label>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Delivery address
              <textarea required rows={2} value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1.5 w-full resize-y border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700" />
            </label>
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-slate-800">Payment method</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {["UPI", "Card"].map((method) => (
                  <label
                    key={method}
                    className={`cursor-pointer border px-3 py-2.5 text-sm font-medium transition ${
                      paymentMethod === method
                        ? "border-emerald-800 bg-emerald-50 text-emerald-900"
                        : "border-slate-300 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="sr-only"
                    />
                    {method}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 flex justify-between border-t border-slate-200 pt-4 font-semibold">
              <span>Total</span><span>₹{total}</span>
            </div>
            <button type="submit" className="mt-5 w-full rounded-lg bg-[#174b3b] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#10392d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b3b]">
              Place order · ₹{total}
            </button>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Demo checkout only. Payment is not collected until a payment provider is integrated.
            </p>
          </form>
        </div>
      )}

      {wishlist.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Saved for later</h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {wishlist.map((item) => (
              <article key={item.id} className="flex items-center gap-3 py-4">
                <img src={item.image} alt="" className="size-16 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{item.name}</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">₹{item.price}</p>
                </div>
                <button type="button" onClick={() => moveToCart(item)} className="rounded-lg border border-[#1c5945] px-3 py-2 text-xs font-semibold text-[#174b3b] hover:bg-emerald-50">
                  Move to cart
                </button>
                <button type="button" aria-label={`Remove ${item.name} from wishlist`} onClick={() => saveWishlist(wishlist.filter((savedItem) => savedItem.id !== item.id))} className="p-2 text-slate-400 hover:text-red-700">
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      <Toast message={toast} onClose={closeToast} tone="success" />
    </section>
  );
};

export default Cart;

import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import Toast from "./Toast";
import {
  CART_KEY,
  WISHLIST_KEY,
  readStoredValue,
  writeStoredValue,
} from "../utils/adminStorage";

const ProductGrid = ({ products }) => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => readStoredValue(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() =>
    readStoredValue(WISHLIST_KEY, []),
  );
  const [toast, setToast] = useState("");
  const closeToast = useCallback(() => setToast(""), []);

  const addToCart = (product) => {
    const updatedCart = cart.some((item) => item.id === product.id)
      ? cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      : [...cart, { ...product, quantity: 1 }];

    try {
      writeStoredValue(CART_KEY, updatedCart);
      setCart(updatedCart);
      setToast(`${product.name} added to cart.`);
    } catch {
      setToast("Could not save your cart. Please try again.");
    }
  };

  const toggleWishlist = (product) => {
    const isSaved = wishlist.some((item) => item.id === product.id);
    const updatedWishlist = isSaved
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product];

    try {
      writeStoredValue(WISHLIST_KEY, updatedWishlist);
      setWishlist(updatedWishlist);
      setToast(isSaved ? "Removed from wishlist." : "Saved for later.");
    } catch {
      setToast("Could not update wishlist. Please try again.");
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 items-stretch gap-2.5 py-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => {
          const isSaved = wishlist.some((item) => item.id === product.id);
          return (
            <article key={product.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="relative flex aspect-[4/3] items-center justify-center bg-[#f7f8f5] p-3 sm:aspect-square sm:p-4">
                <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
                <button
                  type="button"
                  aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} for later`}
                  onClick={() => toggleWishlist(product)}
                  className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm transition hover:text-rose-600 sm:right-2 sm:top-2 sm:size-9"
                >
                  <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                <p className="line-clamp-2 min-h-9 text-[13px] font-semibold leading-snug text-slate-800 sm:text-sm">
                  {product.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{product.category}</p>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <p className="text-base font-bold text-slate-900">₹{product.price}</p>
                  <span className="text-[10px] text-slate-500 sm:text-[11px]">per item</span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    aria-label={`Add ${product.name} to cart`}
                    onClick={() => addToCart(product)}
                    className="inline-flex min-w-0 items-center justify-center gap-1 rounded-md border border-[#1c5945] px-1.5 py-2 text-xs font-semibold text-[#174b3b] transition hover:bg-emerald-50 sm:gap-1.5 sm:px-2 sm:text-sm"
                  >
                    <ShoppingCart size={14} className="shrink-0" />
                    <span className="truncate">Add</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product);
                      navigate("/cart");
                    }}
                    className="min-w-0 rounded-md bg-[#174b3b] px-1.5 py-2 text-xs font-semibold text-white transition hover:bg-[#10392d] sm:px-2 sm:text-sm"
                  >
                    Buy now
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {products.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-slate-500">
            No products match this selection.
          </p>
        )}
      </div>
      <Toast message={toast} onClose={closeToast} />
    </>
  );
};

export default ProductGrid;

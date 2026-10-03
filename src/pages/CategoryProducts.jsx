import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingCart } from "lucide-react";
import { categories } from "../data/categories";
import Toast from "../components/Toast";
import {
  ADMIN_PRODUCTS_KEY,
  CART_KEY,
  WISHLIST_KEY,
  readStoredValue,
  writeStoredValue,
} from "../utils/adminStorage";

const sampleProducts = {
  "dairy-bread-eggs": [
    { name: "Full Cream Milk", price: 32, costPrice: 25 },
    { name: "Farm Fresh Eggs (6 pcs)", price: 58, costPrice: 44 },
    { name: "Whole Wheat Bread", price: 45, costPrice: 34 },
  ],
  "fruits-vegetables": [
    { name: "Fresh Bananas (6 pcs)", price: 40, costPrice: 30 },
    { name: "Red Apples (4 pcs)", price: 120, costPrice: 94 },
    { name: "Farm Tomatoes (500 g)", price: 35, costPrice: 26 },
  ],
  "snacks-munchies": [
    { name: "Classic Salted Chips", price: 20, costPrice: 14 },
    { name: "Masala Peanuts", price: 45, costPrice: 33 },
    { name: "Butter Popcorn", price: 60, costPrice: 45 },
  ],
  "sweet-tooth": [
    { name: "Milk Chocolate Bar", price: 40, costPrice: 29 },
    { name: "Chocolate Cookies", price: 75, costPrice: 55 },
    { name: "Vanilla Ice Cream", price: 110, costPrice: 82 },
  ],
  "cleaning-essentials": [
    { name: "Dishwash Liquid", price: 99, costPrice: 73 },
    { name: "Laundry Detergent (1 kg)", price: 145, costPrice: 112 },
    { name: "Floor Cleaner", price: 120, costPrice: 91 },
  ],
  "sauces-spreads": [
    { name: "Classic Tomato Ketchup", price: 85, costPrice: 64 },
    { name: "Creamy Peanut Butter", price: 180, costPrice: 140 },
    { name: "Green Chilli Sauce", price: 65, costPrice: 48 },
  ],
  "pet-care": [
    { name: "Adult Dog Food (1 kg)", price: 260, costPrice: 205 },
    { name: "Cat Food (400 g)", price: 135, costPrice: 105 },
    { name: "Pet Treats", price: 90, costPrice: 66 },
  ],
  "pharma-wellness": [
    { name: "Daily Vitamin Tablets", price: 149, costPrice: 116 },
    { name: "Hand Sanitizer (100 ml)", price: 55, costPrice: 39 },
    { name: "Digital Thermometer", price: 199, costPrice: 155 },
  ],
};

const CategoryProducts = () => {
  const { categorySlug } = useParams();
  const navigate = useNavigate();
  const category = categories.find((item) => item.slug === categorySlug);
  const [adminProducts, setAdminProducts] = useState(() =>
    readStoredValue(ADMIN_PRODUCTS_KEY, []),
  );
  const [cart, setCart] = useState(() => readStoredValue(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() =>
    readStoredValue(WISHLIST_KEY, []),
  );
  const [toast, setToast] = useState("");
  const closeToast = useCallback(() => setToast(""), []);

  useEffect(() => {
    const refreshProducts = () =>
      setAdminProducts(readStoredValue(ADMIN_PRODUCTS_KEY, []));
    window.addEventListener("storage", refreshProducts);
    window.addEventListener("quickkart-products-updated", refreshProducts);
    return () => {
      window.removeEventListener("storage", refreshProducts);
      window.removeEventListener("quickkart-products-updated", refreshProducts);
    };
  }, []);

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

  if (!category) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Category not found</h1>
        <Link to="/categories" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">
          Back to categories
        </Link>
      </section>
    );
  }

  const products = [
    ...(sampleProducts[category.slug] ?? []).map((product, index) => ({
      id: `${category.slug}-sample-${index}`,
      ...product,
      image: category.image,
      category: category.name,
    })),
    ...adminProducts.filter((product) => product.category === category.name),
  ];

  return (
    <section className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <Link
        to="/categories"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-800"
      >
        <ArrowLeft size={18} />
        All categories
      </Link>

      <header className="mt-5 flex items-center gap-4 border-b border-slate-200 pb-5 sm:mt-7">
        <img src={category.image} alt="" className="size-20 shrink-0 object-contain sm:size-24" />
        <div>
          <p className="text-sm text-slate-500">Shop category</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {category.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{products.length} items</p>
        </div>
      </header>

      <div className="grid grid-cols-2 items-stretch gap-2.5 py-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <article key={product.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="relative flex aspect-[4/3] items-center justify-center bg-[#f7f8f5] p-3 sm:aspect-square sm:p-4">
              <img src={product.image || category.image} alt={product.name} className="h-full w-full object-contain" />
              <button
                type="button"
                aria-label={wishlist.some((item) => item.id === product.id) ? `Remove ${product.name} from wishlist` : `Save ${product.name} for later`}
                onClick={() => toggleWishlist(product)}
                className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm transition hover:text-rose-600 sm:right-2 sm:top-2 sm:size-9"
              >
                <Heart size={16} fill={wishlist.some((item) => item.id === product.id) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="flex flex-1 flex-col p-2.5 sm:p-3">
              <h2 className="line-clamp-2 min-h-9 text-[13px] font-semibold leading-snug text-slate-800 sm:text-sm">
                {product.name}
              </h2>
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
        ))}
        {products.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-slate-500">
            No products in this category yet.
          </p>
        )}
      </div>
      <Toast message={toast} onClose={closeToast} />
    </section>
  );
};

export default CategoryProducts;

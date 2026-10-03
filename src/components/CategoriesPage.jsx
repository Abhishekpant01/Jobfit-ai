import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { categories } from "../data/categories";
import { getCatalogProducts } from "../data/productCatalog";
import ProductGrid from "./ProductGrid";
import {
  ADMIN_PRODUCTS_KEY,
  readStoredValue,
} from "../utils/adminStorage";

const CategoriesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [adminProducts, setAdminProducts] = useState(() =>
    readStoredValue(ADMIN_PRODUCTS_KEY, []),
  );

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

  useEffect(() => {
    if (!mobileCategoriesOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileCategoriesOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileCategoriesOpen]);

  const products = useMemo(
    () => getCatalogProducts(categories, adminProducts),
    [adminProducts],
  );
  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory =
        selectedCategory === "all" ||
        product.category === categories.find((item) => item.slug === selectedCategory)?.name;
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch);
      return inCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const updateSearch = (value) => {
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  const chooseCategory = (slug) => {
    setSelectedCategory(slug);
    setMobileCategoriesOpen(false);
  };

  const selectedCategoryName =
    selectedCategory === "all"
      ? "All products"
      : categories.find((item) => item.slug === selectedCategory)?.name ?? "All products";

  const categoryButtons = (
    <>
      <button
        type="button"
        onClick={() => chooseCategory("all")}
        aria-current={selectedCategory === "all" ? "page" : undefined}
        className={`flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
          selectedCategory === "all"
            ? "bg-emerald-50 font-semibold text-[#174b3b]"
            : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-600">
          All
        </span>
        <span className="truncate">All products</span>
      </button>
      {categories.map((category) => (
        <button
          key={category.slug}
          type="button"
          onClick={() => chooseCategory(category.slug)}
          aria-current={selectedCategory === category.slug ? "page" : undefined}
          title={category.name}
          className={`flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
            selectedCategory === category.slug
              ? "bg-emerald-50 font-semibold text-[#174b3b]"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <img
            src={category.image}
            alt=""
            className="size-9 shrink-0 rounded-md bg-white object-contain"
          />
          <span className="truncate">{category.name}</span>
        </button>
      ))}
    </>
  );

  return (
    <div className="min-h-full bg-[linear-gradient(180deg,_#eaf4eb_0%,_#f8fafc_220px)]">
      <div className="mx-auto w-full max-w-7xl px-3 pb-8 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <Link
          to="/"
          className="mb-4 inline-flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 transition hover:bg-white/70 hover:text-emerald-800"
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
            placeholder="Search products or categories..."
            aria-label="Search products or categories"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
          />
        </label>

        <div className="mt-5 flex items-start gap-4 sm:mt-7">
          <aside
            className={`sticky top-4 hidden shrink-0 rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition-[width] lg:block ${
              sidebarExpanded ? "w-60" : "w-[4.25rem]"
            }`}
          >
            <div className={`mb-2 flex items-center ${sidebarExpanded ? "justify-between px-2" : "justify-center"}`}>
              {sidebarExpanded && (
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Categories
                </span>
              )}
              <button
                type="button"
                aria-label={sidebarExpanded ? "Collapse categories" : "Expand categories"}
                onClick={() => setSidebarExpanded((expanded) => !expanded)}
                className="flex size-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                {sidebarExpanded ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
              </button>
            </div>
            <nav aria-label="Shop categories" className="space-y-1">
              {sidebarExpanded
                ? categoryButtons
                : [
                    <button
                      key="all"
                      type="button"
                      onClick={() => chooseCategory("all")}
                      aria-label="All products"
                      title="All products"
                      className={`flex size-10 items-center justify-center rounded-lg text-xs font-bold ${
                        selectedCategory === "all" ? "bg-emerald-50 text-[#174b3b]" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      All
                    </button>,
                    ...categories.map((category) => (
                      <button
                        key={category.slug}
                        type="button"
                        onClick={() => chooseCategory(category.slug)}
                        aria-label={category.name}
                        title={category.name}
                        className={`flex size-10 items-center justify-center rounded-lg ${
                          selectedCategory === category.slug ? "bg-emerald-50 ring-1 ring-emerald-700/20" : "hover:bg-slate-50"
                        }`}
                      >
                        <img src={category.image} alt="" className="size-8 object-contain" />
                      </button>
                    )),
                  ]}
            </nav>
          </aside>

          <main className="min-w-0 flex-1">
            <button
              type="button"
              aria-expanded={mobileCategoriesOpen}
              onClick={() => setMobileCategoriesOpen(true)}
              className="mb-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm lg:hidden"
            >
              <ChevronRight size={18} />
              Categories
            </button>
            <header className="flex items-end justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Shop
                </p>
                <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                  {selectedCategoryName}
                </h1>
              </div>
              <p className="text-xs text-slate-500 sm:text-sm">
                {visibleProducts.length} items
              </p>
            </header>
            <ProductGrid products={visibleProducts} />
          </main>
        </div>
      </div>
      {mobileCategoriesOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            aria-label="Close categories menu"
            onClick={() => setMobileCategoriesOpen(false)}
            className="absolute inset-0 bg-slate-950/40"
          />
          <aside className="absolute inset-y-0 left-0 w-[min(19rem,85vw)] overflow-y-auto bg-white p-4 shadow-2xl animate-[slide-in_180ms_ease-out]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-bold text-slate-900">Explore categories</h2>
              <button
                type="button"
                aria-label="Close categories menu"
                onClick={() => setMobileCategoriesOpen(false)}
                className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <ChevronLeft size={20} />
              </button>
            </div>
            <nav aria-label="Shop categories" className="space-y-1">
              {categoryButtons}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;

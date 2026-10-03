import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { categories } from "../data/categories";
import ProductGrid from "../components/ProductGrid";
import { getCatalogProducts } from "../data/productCatalog";
import { ADMIN_PRODUCTS_KEY, readStoredValue } from "../utils/adminStorage";

const CategoryProducts = () => {
  const { categorySlug } = useParams();
  const category = categories.find((item) => item.slug === categorySlug);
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

  if (!category) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Category not found</h1>
        <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">
          Back to categories
        </Link>
      </section>
    );
  }

  const products = getCatalogProducts(categories, adminProducts)
    .filter((product) => product.category === category.name);

  return (
    <section className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <Link
        to="/explore"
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

      <ProductGrid products={products} />
    </section>
  );
};

export default CategoryProducts;

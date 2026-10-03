import { useEffect, useMemo, useState } from "react";
import { ImagePlus } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { categories } from "../data/categories";
import { ADMIN_PRODUCTS_KEY, readImageAsDataUrl, writeStoredValue } from "../utils/adminStorage";

const AdminDelivery = () => {
  const { products, setProducts } = useOutletContext();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [category, setCategory] = useState(categories[0].name);
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const photoPreview = useMemo(
    () => (photo ? URL.createObjectURL(photo) : ""),
    [photo],
  );

  useEffect(() => () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (photo && photo.size > 1024 * 1024) {
      setError("Photo must be 1 MB or smaller for browser storage.");
      return;
    }

    try {
      const selectedCategory = categories.find((item) => item.name === category);
      const image = photo
        ? await readImageAsDataUrl(photo)
        : selectedCategory.image;
      const product = {
        id: `${Date.now()}-${name.trim().toLowerCase().replace(/\s+/g, "-")}`,
        name: name.trim(),
        price: Number(price),
        costPrice: Number(costPrice),
        category,
        image,
        createdAt: new Date().toISOString(),
      };
      const updatedProducts = [product, ...products];
      writeStoredValue(ADMIN_PRODUCTS_KEY, updatedProducts);
      setProducts(updatedProducts);
      window.dispatchEvent(new Event("quickkart-products-updated"));
      setName("");
      setPrice("");
      setCostPrice("");
      setPhoto(null);
      setMessage(`${product.name} added to ${category}.`);
    } catch {
      setError("Could not save the product. Browser storage may be full.");
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <header className="mb-6 border-b border-slate-200 pb-5">
        <p className="text-sm text-slate-500">Manage products shown in the shop</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Products
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-semibold text-slate-700">
          Product name
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Organic whole milk"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            >
              {categories.map((item) => (
                <option key={item.name} value={item.name}>{item.name}</option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Selling price
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="0.00"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Cost price
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={costPrice}
              onChange={(event) => setCostPrice(event.target.value)}
              placeholder="Your purchase cost"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>

        <label className="block cursor-pointer border-y border-dashed border-slate-300 py-5 text-sm text-slate-600 transition hover:border-emerald-500">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              setPhoto(event.target.files?.[0] ?? null);
              setError("");
              setMessage("");
            }}
            className="sr-only"
          />
          {photoPreview ? (
            <div className="flex items-center gap-4">
              <img src={photoPreview} alt="Product preview" className="size-20 rounded-xl object-contain" />
              <span className="min-w-0">
                <span className="block font-semibold text-slate-800">{photo.name}</span>
                <span className="mt-1 block text-xs text-slate-500">Choose another image</span>
              </span>
            </div>
          ) : (
            <span className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <ImagePlus size={21} />
              </span>
              <span>
                <span className="block font-semibold text-slate-800">Choose product photo (optional)</span>
                <span className="mt-1 block text-xs text-slate-500">Category image will be used if none is selected</span>
              </span>
            </span>
          )}
        </label>

        <button
          type="submit"
          className="rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
        >
          Add to shop
        </button>
        {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        {message && <p role="status" className="text-sm font-medium text-emerald-800">{message}</p>}
      </form>

      {products.length > 0 && (
        <section className="mt-9 border-t border-slate-200 pt-5">
          <h2 className="mb-3 font-bold text-slate-900">Shop products</h2>
          <div className="divide-y divide-slate-200">
            {products.map((product) => (
              <article key={product.id} className="flex items-center gap-3 py-3">
                <img src={product.image} alt="" className="size-14 rounded-lg object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{product.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{product.category} · ₹{product.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updatedProducts = products.filter((item) => item.id !== product.id);
                    try {
                      writeStoredValue(ADMIN_PRODUCTS_KEY, updatedProducts);
                      setProducts(updatedProducts);
                      window.dispatchEvent(new Event("quickkart-products-updated"));
                      setMessage(`${product.name} removed from shop.`);
                      setError("");
                    } catch {
                      setError("Could not remove this product from browser storage.");
                    }
                  }}
                  className="rounded-md px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
};

export default AdminDelivery;

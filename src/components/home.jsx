import { Link } from "react-router-dom";
import { categories } from "../data/categories";

const Home = ({ searchTerm = "" }) => {
 const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );

  return (
  <section className="mx-auto w-full max-w-7xl px-3 py-7 sm:px-6 sm:py-10 lg:px-8">
    <div className="mb-5 sm:mb-7">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700 sm:text-xs">
        Find your favourites
      </p>
      <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
        Shop by Category
      </h2>
    </div>

    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 md:grid-cols-5">
      {filteredCategories.map((category) => (
        <Link
          key={category.name}
          to={`/categories/${category.slug}`}
          className="group flex min-w-0 flex-col items-center text-center"
        >
          <div className="flex aspect-square w-full max-w-36 items-center justify-center p-2 sm:max-w-40 sm:p-3">
            <img
              src={category.image}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-contain drop-shadow-[0_8px_8px_rgba(15,23,42,0.12)] transition-transform duration-200 group-hover:scale-105"
            />
          </div>
          <p className="mt-2 max-w-40 text-xs font-semibold leading-snug text-slate-700 sm:mt-3 sm:text-sm">
            {category.name}
          </p>
        </Link>
      ))}
    </div>
    {filteredCategories.length === 0 && (
      <p className="py-10 text-center text-sm text-slate-500">
        No categories match “{searchTerm}”.
      </p>
    )}
  </section>
  );
};

export default Home;
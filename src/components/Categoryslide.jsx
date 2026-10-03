import {
  Apple,
  Milk,
  Croissant,
  Cookie,
  Coffee,
  Wheat,
  Soup,
  Sparkles,
  SprayCan,
  Baby,
  Dog,
} from "lucide-react";

const categories = [
  { name: "Fruits & Vegetables", icon: Apple },
  { name: "Dairy & Eggs", icon: Milk },
  { name: "Bakery", icon: Croissant },
  { name: "Snacks", icon: Cookie },
  { name: "Beverages", icon: Coffee },
  { name: "Atta, Rice & Dal", icon: Wheat },
  { name: "Instant Food", icon: Soup },
  { name: "Personal Care", icon: Sparkles },
  { name: "Household", icon: SprayCan },
  { name: "Baby Care", icon: Baby },
  { name: "Pet Care", icon: Dog },
  { name: "Fruits & Vegetables", icon: Apple },
  { name: "Dairy & Eggs", icon: Milk },
  { name: "Bakery", icon: Croissant },
  { name: "Snacks", icon: Cookie },
 
];

const CategorySlider = () => {
  return (
    <section className="mx-auto w-full max-w-7xl border-b border-slate-200/80 px-2 pb-4 pt-3 sm:px-6 lg:px-8">
      {/* Heading */}
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <h2 className="text-base font-bold text-gray-900 sm:text-xl">
          Shop by Category
        </h2>

        <button className="text-xs font-semibold text-green-600 hover:text-green-700 sm:text-sm">
          View All →
        </button>
      </div>

      {/* Slider */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category, index) => {
          const Icon = category.icon;

          return (
            <button
              key={index}
              className="group flex w-[60px] min-w-0 shrink-0 flex-col items-center gap-1.5 sm:w-[82px]"
            >
              {/* Icon */}
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 shadow-sm transition duration-200 group-hover:bg-white group-hover:text-green-600 group-hover:ring-1 group-hover:ring-green-200 group-active:scale-95 sm:h-14 sm:w-14">
                <Icon
                  size={20}
                  strokeWidth={1.8}
                  className="sm:h-7 sm:w-7"
                />
              </div>

              {/* Name */}
              <span className="max-w-[56px] text-center text-[8.8px] font-medium leading-[1.12] text-slate-600 sm:max-w-[74px] sm:text-xs">
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CategorySlider;
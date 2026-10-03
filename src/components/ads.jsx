import { useEffect, useState } from "react";

const ads = [
  { src: "/adv1.png", alt: "Fresh groceries delivered in minutes" },
  { src: "/adv2.png", alt: "Fresh essentials delivered in minutes" },
];

const Ads = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % ads.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Advertisements"
      className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-5 lg:px-8"
    >
      <div className="overflow-hidden md:hidden">
        <div
          className="flex w-[200%] items-start transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeIndex * 50}%)` }}
        >
          {ads.map((ad) => (
            <div key={ad.src} className="w-1/2 shrink-0">
              <img
                src={ad.src}
                alt={ad.alt}
                className="block h-auto w-full rounded-2xl shadow-md shadow-slate-900/10 sm:rounded-3xl"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden grid-cols-2 items-center gap-4 md:grid">
        {ads.map((ad) => (
          <div
            key={ad.src}
            className="flex h-[min(38vh,320px)] items-center justify-center"
          >
            <img
              src={ad.src}
              alt={ad.alt}
              className="h-full w-full rounded-2xl object-contain shadow-md shadow-slate-900/10 lg:rounded-3xl"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Ads;

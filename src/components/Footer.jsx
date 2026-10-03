import React from "react";
import { MapPin, Mail, Phone, Navigation } from "lucide-react";
import { FaInstagram, FaFacebookF, FaGoogle } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="hidden w-full border-t border-gray-200 bg-gradient-to-b from-white via-green-50 to-green-100 md:block">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 md:gap-10">

          {/* Brand */}
          <div className="col-span-full md:col-span-1">
            <h2 className="text-2xl font-bold text-green-600">QuickKart</h2>
            <p className="mt-3 max-w-xs text-sm text-gray-600">
              Groceries delivered in minutes. Fresh, fast, and right to your doorstep.
            </p>

            {/* Social Icons — Insta, Facebook, Google, Map */}
            <div className="mt-5 flex gap-2.5">
              <a
                href="/default"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition hover:bg-gradient-to-tr hover:from-pink-500 hover:to-yellow-500 hover:text-white"
              >
                <FaInstagram size={15} />
              </a>
              <a
                href="/default"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition hover:bg-blue-600 hover:text-white"
              >
                <FaFacebookF size={15} />
              </a>
              <a
                href="/default"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition hover:bg-red-500 hover:text-white"
              >
                <FaGoogle size={15} />
              </a>
              <a
                href="/default"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition hover:bg-green-600 hover:text-white"
              >
                <Navigation size={15} />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="hidden md:block">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
              Categories
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li><a href="/default" className="transition hover:text-green-600">Vegetables</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Fruits</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Dairy & Eggs</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Snacks</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Beverages</a></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-gray-600">
              <li><a href="/default" className="transition hover:text-green-600">About Us</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Contact Us</a></li>
              <li><a href="/default" className="transition hover:text-green-600">FAQs</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Privacy Policy</a></li>
              <li><a href="/default" className="transition hover:text-green-600">Terms</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0 text-green-600" />
                <a href="/default" className="transition hover:text-green-600">
                  Rupnagar, Punjab – 140001
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={15} className="shrink-0 text-green-600" />
                <a href="/default" className="transition hover:text-green-600">
                  quickkart@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={15} className="shrink-0 text-green-600" />
                <a href="/default" className="transition hover:text-green-600">
                  +91 62395 47147
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-300 pt-6 sm:flex-row">
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} QuickKart. All rights reserved.
          </p>
          <p className="text-sm text-gray-600">
            Made with 💚 by{" "}
            <a
              href="https://pantorigin.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-green-600 underline underline-offset-2 transition hover:text-green-700"
            >
              PantOrigin
            </a>
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CUSTOMER_PROFILE_KEY, readStoredValue, writeStoredValue } from "../utils/adminStorage";

const defaultProfile = { name: "", email: "", phone: "", location: "" };

const CustomerProfile = () => {
  const [profile, setProfile] = useState(() =>
    readStoredValue(CUSTOMER_PROFILE_KEY, defaultProfile),
  );
  const [message, setMessage] = useState("");

  const update = (field, value) =>
    setProfile((current) => ({ ...current, [field]: value }));

  const save = (event) => {
    event.preventDefault();
    try {
      writeStoredValue(CUSTOMER_PROFILE_KEY, profile);
      setMessage("Profile saved.");
    } catch {
      setMessage("Could not save your profile in this browser.");
    }
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-7 sm:px-6 sm:py-10">
      <header className="mb-7 border-b border-slate-200 pb-5">
        <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-800">
          <ArrowLeft size={17} /> Back to home
        </Link>
        <p className="text-sm text-slate-500">Your account</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Profile</h1>
      </header>
      <form onSubmit={save} className="space-y-5">
        {[
          ["name", "Name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone", "tel"],
          ["location", "Delivery address", "text"],
        ].map(([field, label, type]) => (
          <label key={field} className="block text-sm font-medium text-slate-700">
            {label}
            <input
              required
              type={type}
              value={profile[field] ?? ""}
              onChange={(event) => update(field, event.target.value)}
              className="mt-1.5 w-full border border-slate-300 bg-white px-3 py-3 outline-none focus:border-emerald-700"
            />
          </label>
        ))}
        <button type="submit" className="bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900">
          Save profile
        </button>
        {message && <p role="status" className="text-sm text-emerald-800">{message}</p>}
      </form>
    </section>
  );
};

export default CustomerProfile;

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ADMIN_PROFILE_KEY, writeStoredValue } from "../utils/adminStorage";

const AdminProfile = () => {
  const { profile, setProfile } = useOutletContext();
  const [draft, setDraft] = useState(profile);
  const [message, setMessage] = useState("");

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    try {
      writeStoredValue(ADMIN_PROFILE_KEY, draft);
      setProfile(draft);
      setMessage("Profile saved.");
    } catch {
      setMessage("Could not save your profile in browser storage.");
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-6">
        <p className="text-sm text-slate-500">Your account details</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Profile</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          { name: "name", label: "Name", type: "text" },
          { name: "email", label: "Email", type: "email" },
          { name: "phone", label: "Phone", type: "tel" },
          { name: "location", label: "Location", type: "text" },
        ].map(({ name, label, type }) => (
          <label key={name} className="block text-sm font-semibold text-slate-700">
            {label}
            <input
              required={name === "name" || name === "email"}
              type={type}
              value={draft[name]}
              onChange={(event) => updateField(name, event.target.value)}
              placeholder={name === "location" ? "City, area" : ""}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        ))}

        <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900">
          Save changes
        </button>
        {message && <p role="status" className={`text-sm font-medium ${message.startsWith("Could") ? "text-red-700" : "text-emerald-800"}`}>{message}</p>}
      </form>
    </section>
  );
};

export default AdminProfile;

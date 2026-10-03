import { useEffect } from "react";
import { Check, Info } from "lucide-react";

const Toast = ({ message, onClose, tone = "info" }) => {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const Icon = tone === "success" ? Check : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-24 z-[70] mx-auto flex max-w-md items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-[0_12px_40px_rgba(15,23,42,0.18)] md:bottom-6"
    >
      <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${tone === "success" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
        <Icon size={15} />
      </span>
      <p className="leading-6">{message}</p>
    </div>
  );
};

export default Toast;

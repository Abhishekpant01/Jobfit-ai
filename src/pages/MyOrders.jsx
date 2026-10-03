import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CUSTOMER_ORDERS_KEY, readStoredValue } from "../utils/adminStorage";

const MyOrders = () => {
  const [orders, setOrders] = useState(() =>
    readStoredValue(CUSTOMER_ORDERS_KEY, []),
  );

  useEffect(() => {
    const refreshOrders = () =>
      setOrders(readStoredValue(CUSTOMER_ORDERS_KEY, []));
    window.addEventListener("storage", refreshOrders);
    window.addEventListener("quickkart-orders-updated", refreshOrders);
    return () => {
      window.removeEventListener("storage", refreshOrders);
      window.removeEventListener("quickkart-orders-updated", refreshOrders);
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      <header className="mb-7 border-b border-slate-200 pb-5">
        <Link to="/categories" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-800">
          <ArrowLeft size={17} /> Continue shopping
        </Link>
        <p className="text-sm text-slate-500">Your purchases</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">My orders</h1>
      </header>
      {orders.length === 0 ? (
        <div className="border-y border-slate-200 py-12 text-center">
          <p className="text-slate-700">You have not ordered anything yet.</p>
          <Link to="/categories" className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline underline-offset-4">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {orders.map((order) => (
            <article key={order.id} className="py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">Order {order.id}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="text-sm font-semibold capitalize text-emerald-800">
                  {order.status}
                </span>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                {order.items.map((item) => (
                  <li key={`${order.id}-${item.name}`}>{item.name} × {item.quantity}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm font-bold text-slate-900">Total ₹{order.amount}</p>
              <p className="mt-1 text-xs text-slate-500">
                Payment pending integration — no payment was collected.
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default MyOrders;

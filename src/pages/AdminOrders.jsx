import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ADMIN_ORDERS_KEY,
  CUSTOMER_ORDERS_KEY,
  readStoredValue,
  writeStoredValue,
} from "../utils/adminStorage";

const statuses = [
  "received",
  "seen",
  "preparing",
  "dispatched",
  "completed",
  "cancelled",
];

const statusLabel = {
  received: "New order",
  seen: "Seen",
  preparing: "Preparing",
  dispatched: "Sent out",
  completed: "Completed",
  cancelled: "Cancelled",
};

const AdminOrders = () => {
  const { orders, setOrders } = useOutletContext();
  const [storageError, setStorageError] = useState("");

  const updateOrder = (orderId, updates) => {
    const updatedOrders = orders.map((order) =>
      order.id === orderId ? { ...order, ...updates } : order,
    );

    try {
      writeStoredValue(ADMIN_ORDERS_KEY, updatedOrders);
      const customerOrders = readStoredValue(CUSTOMER_ORDERS_KEY, []).map((order) =>
        order.id === orderId ? { ...order, ...updates } : order,
      );
      writeStoredValue(CUSTOMER_ORDERS_KEY, customerOrders);
      setOrders(updatedOrders);
      window.dispatchEvent(new Event("quickkart-orders-updated"));
      setStorageError("");
    } catch {
      setStorageError("Could not save this change in browser storage.");
    }
  };

  return (
    <section>
      <header className="mb-6 border-b border-slate-200 pb-5">
        <p className="text-sm text-slate-500">Customer notifications</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Incoming orders
        </h1>
      </header>

      {storageError && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {storageError}
        </p>
      )}

      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {orders.map((order) => (
          <article key={order.id} className="py-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-slate-900">{order.customer}</h2>
                  {!order.seen && (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                      New
                    </span>
                  )}
                  <span className="text-xs text-slate-500">{order.id}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {order.createdAt} · via {order.source}
                </p>
              </div>
              <p className="font-bold text-slate-900">₹{order.amount}</p>
            </div>

            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Items</dt>
                <dd className="mt-1 text-slate-700">
                  {order.items.map((item) =>
                    typeof item === "string"
                      ? item
                      : `${item.name} × ${item.quantity}`,
                  ).join(", ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Contact</dt>
                <dd className="mt-1 text-slate-700">{order.phone}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Delivery address</dt>
                <dd className="mt-1 text-slate-700">{order.address}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="text-sm font-medium text-slate-600">
                Status
                <select
                  value={order.status}
                  onChange={(event) => updateOrder(order.id, { status: event.target.value })}
                  className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>{statusLabel[status]}</option>
                  ))}
                </select>
              </label>
              {!order.seen && (
                <button
                  type="button"
                  onClick={() => updateOrder(order.id, { seen: true })}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  Mark as seen
                </button>
              )}
            </div>
          </article>
        ))}
        {orders.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">No orders have arrived yet.</p>
        )}
      </div>
    </section>
  );
};

export default AdminOrders;

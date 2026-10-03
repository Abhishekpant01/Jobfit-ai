import { Link, useOutletContext } from "react-router-dom";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const getItems = (order) =>
  Array.isArray(order.items)
    ? order.items.map((item) =>
        typeof item === "string"
          ? item
          : `${item.name} × ${item.quantity}`,
      )
    : [];

const AdminDashboard = () => {
  const { orders } = useOutletContext();
  const now = new Date();
  const monthOrders = orders.filter((order) => {
    const createdAt = new Date(order.createdAt);
    return (
      !Number.isNaN(createdAt.getTime()) &&
      createdAt.getMonth() === now.getMonth() &&
      createdAt.getFullYear() === now.getFullYear()
    );
  });
  const completedOrders = monthOrders.filter((order) => order.status === "completed");
  const monthlyProfit = completedOrders.reduce((total, order) => {
    const cost = (order.items ?? []).reduce(
      (sum, item) =>
        sum +
        (typeof item === "string"
          ? 0
          : Number(item.costPrice ?? 0) * Number(item.quantity ?? 1)),
      0,
    );
    return total + Number(order.amount ?? 0) - cost;
  }, 0);
  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(now);

  return (
    <div>
      <header className="mb-7 border-b border-slate-200 pb-5">
        <p className="text-sm text-slate-500">{monthLabel}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Business summary</h1>
      </header>

      <section aria-label="Monthly business summary" className="grid gap-6 border-y border-slate-200 py-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-200">
        <div className="sm:px-5 sm:first:pl-0">
          <p className="text-sm text-slate-500">Orders this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{monthOrders.length}</p>
        </div>
        <div className="sm:px-5">
          <p className="text-sm text-slate-500">Completed orders</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{completedOrders.length}</p>
        </div>
        <div className="sm:px-5 sm:last:pr-0">
          <p className="text-sm text-slate-500">Profit on completed orders</p>
          <p className="mt-2 text-3xl font-semibold text-[#1c5945]">{formatMoney(monthlyProfit)}</p>
        </div>
      </section>
      <p className="mt-3 text-xs text-slate-500">
        Profit is calculated from completed orders using product cost prices.
      </p>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-[#1c5945] underline-offset-4 hover:underline">
            View orders
          </Link>
        </div>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {orders.slice(0, 5).map((order) => (
            <Link key={order.id} to="/admin/orders" className="flex items-start justify-between gap-4 py-4 hover:bg-white/70">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{order.customer}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {order.id} · {new Date(order.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 truncate text-sm text-slate-600">{getItems(order).join(", ")}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-slate-800">{formatMoney(order.amount ?? 0)}</p>
                <p className="mt-1 text-xs capitalize text-slate-500">{order.status}</p>
              </div>
            </Link>
          ))}
          {orders.length === 0 && (
            <p className="py-8 text-sm text-slate-500">No customer orders yet.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;

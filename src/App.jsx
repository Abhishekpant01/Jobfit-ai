import { useEffect } from "react";
import { Routes, Route, useLocation, Navigate, useParams } from "react-router-dom";
import Layout from "./layout";
import HomePage from "./pages/Home";
import CategoriesPage from "./pages/Categoriespage";
import Login from "./pages/Login";
import AdminLayout from "./components/Admin/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminDelivery from "./pages/AdminDelivery";
import AdminProfile from "./pages/AdminProfile";
import CategoryProducts from "./pages/CategoryProducts";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import CustomerProfile from "./pages/CustomerProfile";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const LegacyCategoryRedirect = () => {
  const { categorySlug } = useParams();
  return <Navigate to={`/explore/${categorySlug}`} replace />;
};

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<CategoriesPage />} />
          <Route path="/explore/:categorySlug" element={<CategoryProducts />} />
          <Route path="/categories" element={<Navigate to="/explore" replace />} />
          <Route path="/categories/:categorySlug" element={<LegacyCategoryRedirect />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/profile" element={<CustomerProfile />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="delivery" element={<AdminDelivery />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
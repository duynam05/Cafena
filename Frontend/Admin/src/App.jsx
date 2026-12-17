import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Payments from "./pages/Payments";
import Promotions from "./pages/Promotions";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Reviews from "./pages/Reviews";
import AiTesting from "./pages/AiTesting";
import AiEvaluation from "./pages/AiEvaluation";
import Staff from "./pages/Staff";

import AdminSession from "./components/AdminSession";
import { Unavailable } from "./components/ApiStatus";

const pages = {
  orders: <Orders />,
  payments: <Payments />,
  invoices: <Unavailable name="H?a ??n" />,
  promotions: <Promotions />,
  products: <Products />,
  categories: <Categories />,
  inventory: <Inventory />,
  customers: <Customers />,
  reviews: <Reviews />,
  posts: <Unavailable name="B?i vi?t" />,
  contacts: <Unavailable name="Li?n h?" />,
  reservations: <Unavailable name="??t b?n" />,
  "ai-testing": <AiTesting />,
  "ai-evaluation": <AiEvaluation />,
  staff: <Staff />,
  "activity-logs": <Unavailable name="Nh?t k? thao t?c" />,
};

export default function App() {
  return (
    <BrowserRouter>
      <AdminSession>
        {(user, logout) => <Routes>
          <Route element={<AdminLayout user={user} logout={logout} />}>
            <Route index element={<Dashboard />} />
            {Object.entries(pages).map(([path, page]) => (
              <Route key={path} path={path} element={
                ["staff", "customers"].includes(path) && user.role !== "ADMIN"
                  ? <p role="alert">B?n kh?ng c? quy?n truy c?p m?n h?nh n?y.</p>
                  : page
              } />
            ))}
            <Route path="*" element={<p>Kh?ng t?m th?y m?n h?nh.</p>} />
          </Route>
        </Routes>}
      </AdminSession>
    </BrowserRouter>
  );
}

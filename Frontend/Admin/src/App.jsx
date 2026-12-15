import { BrowserRouter, Routes, Route } from "react-router-dom";

import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Payments from "./pages/Payments";
import Invoices from "./pages/Invoices";
import Promotions from "./pages/Promotions";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import Reviews from "./pages/Reviews";
import Posts from "./pages/Posts";
import Contacts from "./pages/Contacts";
import Reservations from "./pages/Reservations";
import AiTesting from "./pages/AiTesting";
import AiEvaluation from "./pages/AiEvaluation";
import Staff from "./pages/Staff";
import ActivityLogs from "./pages/ActivityLogs";

const pages = [
  { path: "orders", name: "Đơn hàng" },
  { path: "payments", name: "Thanh toán & Hoàn tiền" },
  { path: "invoices", name: "Hóa đơn" },
  { path: "promotions", name: "Khuyến mãi" },
  { path: "products", name: "Sản phẩm" },
  { path: "categories", name: "Danh mục sản phẩm" },
  { path: "inventory", name: "Kho hàng" },
  { path: "customers", name: "Danh sách khách hàng" },
  { path: "reviews", name: "Đánh giá sản phẩm" },
  { path: "posts", name: "Bài viết" },
  { path: "contacts", name: "Liên hệ" },
  { path: "reservations", name: "Đặt bàn" },
  { path: "ai-testing", name: "Kiểm thử gợi ý" },
  { path: "ai-evaluation", name: "Đánh giá kết quả" },
  { path: "staff", name: "Nhân viên & Phân quyền" },
  { path: "activity-logs", name: "Nhật ký thao tác" },
];

function PlaceholderPage({ name }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#d1cfcf] p-8">
      <p className="text-xs text-emerald-400">CAFENA ADMIN</p>

      <h1 className="mt-2 text-2xl font-bold">{name}</h1>

      <p className="mt-4 text-sm text-slate-400">
        Giao diện chức năng này sẽ được triển khai trong giai đoạn tiếp theo.
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />

          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={
                page.path === "orders" ? (
                  <Orders />
                ) : page.path === "payments" ? (
                  <Payments />
                ) : page.path === "invoices" ? (
                  <Invoices />
                ) : page.path === "promotions" ? (
                  <Promotions />
                ) : page.path === "products" ? (
                  <Products />
                ) : page.path === "categories" ? (
                  <Categories />
                ) : page.path === "inventory" ? (
                  <Inventory />
                ) : page.path === "customers" ? (
                  <Customers />
                ) : page.path === "reviews" ? (
                  <Reviews />
                ) : page.path === "posts" ? (
                  <Posts />
                ) : page.path === "contacts" ? (
                  <Contacts />
                ) : page.path === "reservations" ? (
                  <Reservations />
                ) : page.path === "ai-testing" ? (
                  <AiTesting />
                ) : page.path === "ai-evaluation" ? (
                  <AiEvaluation />
                ) : page.path === "staff" ? (
                  <Staff />
                ) : page.path === "activity-logs" ? (
                  <ActivityLogs />
                ) : (
                  <PlaceholderPage name={page.name} />
                )
              }
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

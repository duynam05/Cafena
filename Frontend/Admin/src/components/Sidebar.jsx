import {
  LayoutDashboard,
  ShoppingCart,
  CreditCard,
  Receipt,
  TicketPercent,
  Package,
  FolderTree,
  Warehouse,
  Users,
  Star,
  Newspaper,
  Mail,
  CalendarDays,
  Sparkles,
  ClipboardCheck,
  UserCog,
  History,
  Coffee,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import AccountAvatar from "./AccountAvatar";

const menuGroups = [
  {
    title: "TỔNG QUAN",
    items: [{ name: "Dashboard", path: "/", icon: LayoutDashboard }],
  },
  {
    title: "BÁN HÀNG",
    items: [
      { name: "Đơn hàng", path: "/orders", icon: ShoppingCart },
      { name: "Thanh toán & Hoàn tiền", path: "/payments", icon: CreditCard },
      { name: "Hóa đơn", path: "/invoices", icon: Receipt },
      { name: "Khuyến mãi", path: "/promotions", icon: TicketPercent },
    ],
  },
  {
    title: "SẢN PHẨM & KHO",
    items: [
      { name: "Sản phẩm", path: "/products", icon: Package },
      { name: "Danh mục sản phẩm", path: "/categories", icon: FolderTree },
      { name: "Kho hàng", path: "/inventory", icon: Warehouse },
    ],
  },
  {
    title: "KHÁCH HÀNG",
    items: [
      { name: "Danh sách khách hàng", path: "/customers", icon: Users },
      { name: "Đánh giá sản phẩm", path: "/reviews", icon: Star },
    ],
  },
  {
    title: "NỘI DUNG & DỊCH VỤ",
    items: [
      { name: "Bài viết", path: "/posts", icon: Newspaper },
      { name: "Liên hệ", path: "/contacts", icon: Mail },
      { name: "Đặt bàn", path: "/reservations", icon: CalendarDays },
    ],
  },
  {
    title: "GỢI Ý AI",
    items: [
      { name: "Kiểm thử gợi ý", path: "/ai-testing", icon: Sparkles },
      {
        name: "Đánh giá kết quả",
        path: "/ai-evaluation",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    title: "HỆ THỐNG",
    items: [
      { name: "Nhân viên & Phân quyền", path: "/staff", icon: UserCog },
      { name: "Nhật ký thao tác", path: "/activity-logs", icon: History },
    ],
  },
];

function Sidebar({ collapsed, user }) {
  const { role } = user;
  const roleLabel = role === "ADMIN" ? "Quản trị viên" : "Nhân viên";
  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/10 bg-[#172331] text-white transition-[width] duration-400 ease-in-out ${
        collapsed ? "w-[76px]" : "w-[250px]"
      }`}
    >
      {/* LOGO */}
      <div
        className={`flex h-[65px] shrink-0 items-center border-b border-white/10 ${
          collapsed ? "justify-center px-2" : "gap-3 px-5"
        }`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500">
          <Coffee size={21} className="text-white" />
        </div>

        <div
          className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
            collapsed
              ? "max-w-0 translate-x-[-8px] opacity-0"
              : "max-w-[160px] translate-x-0 opacity-100"
          }`}
        >
          <h1 className="text-lg font-bold tracking-wide">Cafena</h1>
          <p className="text-[11px] text-slate-400">ADMINISTRATION</p>
        </div>
      </div>

      {/* MENU */}
      <nav
        className={`flex-1 space-y-5 overflow-y-auto py-5 ${
          collapsed ? "px-2" : "px-3"
        }`}
      >
        {menuGroups.map((group) => (
          <div key={group.title}>
            <p
              className={`mb-2 overflow-hidden whitespace-nowrap px-3 text-[10px] font-semibold tracking-wider text-slate-400 transition-all duration-300 ease-in-out ${
                collapsed ? "max-h-0 opacity-0" : "max-h-6 opacity-100"
              }`}
            >
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.filter(({ path }) => role === "ADMIN" || !["/staff", "/customers"].includes(path)).map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    title={collapsed ? item.name : ""}
                    className={({ isActive }) =>
                      `flex items-center rounded-lg py-2.5 text-[13px] transition-all ${
                        collapsed ? "justify-center px-2" : "gap-3 px-3"
                      } ${
                        isActive
                          ? "bg-emerald-500/15 font-semibold text-emerald-400"
                          : "text-slate-300 admin-hover hover:text-white"
                      }`
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} className="shrink-0" />

                    <span
                      className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                        collapsed
                          ? "max-w-0 translate-x-[-8px] opacity-0"
                          : "max-w-[190px] translate-x-0 opacity-100"
                      }`}
                    >
                      {item.name}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* THÔNG TIN QUẢN TRỊ VIÊN */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "gap-3"
          }`}
          title={collapsed ? roleLabel : ""}
        >
          <AccountAvatar user={user} />

          <div
            className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
              collapsed
                ? "max-w-0 translate-x-[-8px] opacity-0"
                : "max-w-[160px] translate-x-0 opacity-100"
            }`}
          >
            <p className="text-xs font-semibold">{roleLabel}</p>
            <p className="text-[11px] text-slate-400">Admin Cafena</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Bell, Mail, Menu, CheckCheck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

// DANH SÁCH CÁC TRANG CÓ THỂ TÌM KIẾM
const searchablePages = [
  { name: "Dashboard", path: "/" },
  { name: "Đơn hàng", path: "/orders" },
  { name: "Thanh toán & Hoàn tiền", path: "/payments" },
  { name: "Hóa đơn", path: "/invoices" },
  { name: "Khuyến mãi", path: "/promotions" },
  { name: "Sản phẩm", path: "/products" },
  { name: "Danh mục sản phẩm", path: "/categories" },
  { name: "Kho hàng", path: "/inventory" },
  { name: "Danh sách khách hàng", path: "/customers" },
  { name: "Đánh giá sản phẩm", path: "/reviews" },
  { name: "Bài viết", path: "/posts" },
  { name: "Liên hệ", path: "/contacts" },
  { name: "Đặt bàn", path: "/reservations" },
  { name: "Kiểm thử gợi ý", path: "/ai-testing" },
  { name: "Đánh giá kết quả", path: "/ai-evaluation" },
  { name: "Nhân viên & Phân quyền", path: "/staff" },
  { name: "Nhật ký thao tác", path: "/activity-logs" },
];

// DỮ LIỆU THÔNG BÁO MẪU
const initialNotifications = [
  {
    id: 1,
    title: "Đơn hàng mới",
    message: "Bạn có đơn hàng #DH-2026-084 cần xác nhận.",
    time: "5 phút trước",
    read: false,
  },
  {
    id: 2,
    title: "Yêu cầu hoàn tiền",
    message: "Có yêu cầu hoàn tiền #HT-109 đang chờ duyệt.",
    time: "15 phút trước",
    read: false,
  },
  {
    id: 3,
    title: "Giao dịch thanh toán",
    message: "Giao dịch GD-99238 đã được đối soát.",
    time: "1 giờ trước",
    read: true,
  },
];

function Header({ collapsed, onToggleSidebar }) {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // TRẠNG THÁI TÌM KIẾM
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // TRẠNG THÁI THÔNG BÁO VÀ TIN NHẮN
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);

  const [notifications, setNotifications] = useState(initialNotifications);

  // ĐẾM THÔNG BÁO CHƯA ĐỌC
  const unreadCount = notifications.filter((item) => !item.read).length;

  // TÌM KIẾM TRANG
  const filteredPages = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return [];

    return searchablePages.filter((page) =>
      page.name.toLowerCase().includes(keyword),
    );
  }, [search]);

  // TỰ ĐỘNG THEO CHẾ ĐỘ SÁNG / TỐI CỦA WINDOWS
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      document.documentElement.classList.toggle("dark", mediaQuery.matches);
    };

    // Áp dụng chế độ hiện tại
    applyTheme();

    // Theo dõi khi Windows thay đổi chế độ
    mediaQuery.addEventListener("change", applyTheme);

    return () => {
      mediaQuery.removeEventListener("change", applyTheme);
    };
  }, []);

  // PHÍM TẮT CTRL + K
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        setShowSearch(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  // CHUYỂN ĐẾN TRANG ĐƯỢC CHỌN
  const handleNavigate = (path) => {
    navigate(path);
    setSearch("");
    setShowSearch(false);
  };

  // XỬ LÝ PHÍM ENTER VÀ ESC
  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter" && filteredPages.length > 0) {
      handleNavigate(filteredPages[0].path);
    }

    if (event.key === "Escape") {
      setSearch("");
      setShowSearch(false);
      searchRef.current?.blur();
    }
  };

  // ĐÁNH DẤU MỘT THÔNG BÁO ĐÃ ĐỌC
  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  };

  // ĐÁNH DẤU TẤT CẢ THÔNG BÁO ĐÃ ĐỌC
  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        read: true,
      })),
    );
  };

  return (
    <header
      className={`fixed right-0 top-0 z-30 flex h-[65px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 transition-all duration-400 ease-in-out dark:border-slate-700 dark:bg-slate-900 sm:px-6 ${
        collapsed ? "left-[76px]" : "left-[250px]"
      }`}
    >
      {/* BÊN TRÁI */}
      <div className="flex shrink-0 items-center gap-4">
        <button
          type="button"
          title={collapsed ? "Mở rộng Sidebar" : "Thu gọn Sidebar"}
          onClick={onToggleSidebar}
          className="text-slate-500 transition hover:text-emerald-600 dark:text-slate-400"
        >
          <Menu size={20} />
        </button>

        <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-200 md:block">
          Trang quản trị
        </span>
      </div>

      {/* THANH TÌM KIẾM */}
      <div className="relative mx-auto w-full max-w-[480px] flex-1">
        <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800">
          <Search size={18} className="shrink-0 text-slate-400" />

          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShowSearch(true);
            }}
            onFocus={() => setShowSearch(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Tìm kiếm trang hoặc chức năng..."
            className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />

          {search ? (
            <button
              type="button"
              title="Xóa tìm kiếm"
              onClick={() => {
                setSearch("");
                setShowSearch(false);
                searchRef.current?.focus();
              }}
              className="shrink-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X size={15} />
            </button>
          ) : (
            <span className="hidden shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 sm:block">
              Ctrl K
            </span>
          )}
        </div>

        {/* KẾT QUẢ TÌM KIẾM */}
        {showSearch && search.trim() && (
          <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <p className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Kết quả tìm kiếm
            </p>

            {filteredPages.length > 0 ? (
              filteredPages.map((page) => (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => handleNavigate(page.path)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
                >
                  <Search size={15} className="text-slate-400" />
                  {page.name}
                </button>
              ))
            ) : (
              <p className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                Không tìm thấy trang phù hợp.
              </p>
            )}
          </div>
        )}
      </div>

      {/* BÊN PHẢI */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {/* TIN NHẮN */}
        <div className="relative">
          <button
            type="button"
            title="Tin nhắn"
            onClick={() => {
              setShowMessages((current) => !current);
              setShowNotifications(false);
            }}
            className="text-slate-500 transition hover:text-emerald-600 dark:text-slate-400"
          >
            <Mail size={19} />
          </button>

          {showMessages && (
            <div className="absolute right-0 top-10 z-50 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Tin nhắn
              </h3>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Hiện chưa có tin nhắn mới.
              </p>

              <button
                type="button"
                onClick={() => setShowMessages(false)}
                className="mt-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
              >
                Đóng
              </button>
            </div>
          )}
        </div>

        {/* THÔNG BÁO */}
        <div className="relative">
          <button
            type="button"
            title="Thông báo"
            onClick={() => {
              setShowNotifications((current) => !current);
              setShowMessages(false);
            }}
            className="relative text-slate-500 transition hover:text-emerald-600 dark:text-slate-400"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-10 z-50 w-[320px] max-w-[calc(100vw-280px)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Thông báo
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {unreadCount} thông báo chưa đọc
                  </p>
                </div>

                <button
                  type="button"
                  title="Đánh dấu tất cả đã đọc"
                  onClick={markAllAsRead}
                  className="text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                >
                  <CheckCheck size={18} />
                </button>
              </div>

              <div className="max-h-[340px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => markAsRead(item.id)}
                      className={`w-full border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 ${
                        !item.read
                          ? "bg-emerald-50/60 dark:bg-emerald-950/30"
                          : "bg-white dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.title}
                        </p>

                        {!item.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                        )}
                      </div>

                      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                        {item.message}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        {item.time}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    Bạn chưa có thông báo nào.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-full px-4 py-3 text-center text-xs font-semibold text-emerald-700 hover:bg-slate-50 dark:text-emerald-400 dark:hover:bg-slate-800"
              >
                Đóng thông báo
              </button>
            </div>
          )}
        </div>

        {/* AVATAR */}
        <div
          title="Quản trị viên"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white"
        >
          TH
        </div>
      </div>
    </header>
  );
}

export default Header;

import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { Outlet } from "react-router-dom";

function AdminLayout() {
  // Trạng thái thu gọn Sidebar
  const [collapsed, setCollapsed] = useState(false);

  // Hàm bật / tắt Sidebar
  const toggleSidebar = () => {
    setCollapsed((current) => !current);
  };

  // Chiều rộng Sidebar
  const sidebarWidth = collapsed ? "76px" : "250px";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Sidebar collapsed={collapsed} />

      <Header collapsed={collapsed} onToggleSidebar={toggleSidebar} />

      <main
        className="min-h-screen bg-[#F8FAFC] pt-[65px] transition-[margin] duration-400 ease-in-out dark:bg-slate-950"
        style={{ marginLeft: sidebarWidth }}
      >
        <div className="min-h-[calc(100vh-65px)] p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;

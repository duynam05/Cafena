import { useState } from "react";
import StaffTable from "../components/staff/StaffTable";
import PermissionMatrix from "../components/staff/PermissionMatrix";
import StaffForm from "../components/staff/StaffForm";
import {
  initialStaff,
  viewOnlyPermissions,
  fullPermissions,
  CURRENT_USER_ID,
} from "../data/staffData";

function Staff() {
  const [staff, setStaff] = useState(initialStaff);
  const [filters, setFilters] = useState({
    search: "",
    role: "all",
    status: "all",
  });
  const [selectedId, setSelectedId] = useState(initialStaff[1].id);
  const [editing, setEditing] = useState(null);

  // TÌM KIẾM VÀ LỌC
  const keyword = filters.search.trim().toLowerCase();
  const filtered = staff.filter(
    (s) =>
      `${s.name} ${s.email}`.toLowerCase().includes(keyword) &&
      (filters.role === "all" || s.role === filters.role) &&
      (filters.status === "all" || s.active === (filters.status === "active")),
  );
  const selected = staff.find((s) => s.id === selectedId);

  // Admin hoạt động cuối cùng và tài khoản đang đăng nhập được bảo vệ
  const isLastAdmin = (s) =>
    s.role === "admin" &&
    s.active &&
    staff.filter((x) => x.role === "admin" && x.active).length === 1;
  const update = (id, changes) =>
    setStaff(staff.map((s) => (s.id === id ? { ...s, ...changes } : s)));

  const save = (data) => {
    if (!data.id) {
      const id = Date.now();
      setStaff([
        { ...data, id, active: true, permissions: viewOnlyPermissions() },
        ...staff,
      ]);
      setSelectedId(id);
    } else {
      const roleChanged =
        data.role !== staff.find((s) => s.id === data.id).role;
      // Đổi vai trò thì đặt lại quyền: Admin toàn quyền, Staff chỉ xem
      update(
        data.id,
        roleChanged
          ? {
              ...data,
              permissions:
                data.role === "admin"
                  ? fullPermissions()
                  : viewOnlyPermissions(),
            }
          : data,
      );
    }
    setEditing(null);
  };

  const toggleActive = (s) => {
    if (s.active && (s.id === CURRENT_USER_ID || isLastAdmin(s))) {
      return window.alert(
        "Không thể vô hiệu hóa tài khoản đang đăng nhập hoặc Admin hoạt động cuối cùng.",
      );
    }
    if (
      window.confirm(
        `${s.active ? "Vô hiệu hóa" : "Kích hoạt lại"} tài khoản của ${s.name}?`,
      )
    )
      update(s.id, { active: !s.active });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">HỆ THỐNG</p>
          <h1 className="text-2xl font-bold">Nhân viên & Phân quyền</h1>
        </div>
        <button
          onClick={() => setEditing({ name: "", email: "", role: "staff" })}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white"
        >
          + Thêm nhân viên
        </button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <StaffTable
          staff={filtered}
          selectedId={selectedId}
          filters={filters}
          onFilter={setFilters}
          onSelect={setSelectedId}
          onEdit={setEditing}
          onToggleActive={toggleActive}
        />
        <PermissionMatrix
          key={`${selected.id}-${selected.role}`}
          staff={selected}
          onSave={(permissions) => update(selected.id, { permissions })}
        />
      </div>

      {editing && (
        <StaffForm
          staff={editing}
          others={staff.filter((s) => s.id !== editing.id)}
          roleLocked={Boolean(editing.id) && isLastAdmin(editing)}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Staff;

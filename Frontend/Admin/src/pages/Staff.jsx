import { useState } from "react";
import StaffTable from "../components/staff/StaffTable";
import StaffForm from "../components/staff/StaffForm";
import { all, request, session, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";

function Staff() {
  const resource = useResource(async () => {
    const users = await Promise.all([all("/users", { role: "ADMIN" }), all("/users", { role: "STAFF" })]);
    return users.flat().map((u) => ({ id: u.id, name: u.fullName, email: u.email,
      role: u.role.toLowerCase(), active: u.isActive }));
  });
  const mutation = useMutation(resource.reload);
  const staff = resource.data || [];
  const currentId = session()?.user.id;
  const [filters, setFilters] = useState({
    search: "",
    role: "all",
    status: "all",
  });
  const [selectedId, setSelectedId] = useState(null);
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
  const save = (data) => mutation.run(() => request("/users/" + data.id, "PATCH", {
    fullName: data.name, ...(data.id !== currentId && !isLastAdmin(data) ? { role: data.role.toUpperCase() } : {}),
  }), () => setEditing(null));

  const toggleActive = (s) => {
    if (s.active && (s.id === currentId || isLastAdmin(s))) {
      return window.alert(
        "Không thể vô hiệu hóa tài khoản đang đăng nhập hoặc Admin hoạt động cuối cùng.",
      );
    }
    if (
      window.confirm(
        `${s.active ? "Vô hiệu hóa" : "Kích hoạt lại"} tài khoản của ${s.name}?`,
      )
    )
      mutation.run(() => request("/users/" + s.id, "PATCH", { isActive: !s.active }));
  };

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
      <fieldset disabled={mutation.busy} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">HỆ THỐNG</p>
          <h1 className="text-2xl font-bold">Nhân viên & Phân quyền</h1>
        </div>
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
        {selected && <aside className="rounded-xl border bg-white p-5">
          <h2 className="font-semibold">Quyền theo vai trò</h2>
          <p className="mt-2">{selected.name} · {selected.role === "admin" ? "Admin" : "Staff"}</p>
          <p className="mt-2 text-sm text-slate-500">Máy chủ kiểm tra quyền truy cập dựa trên vai trò của tài khoản.</p>
        </aside>}
      </div>

      {editing && (
        <StaffForm
          staff={editing}
          others={staff.filter((s) => s.id !== editing.id)}
          roleLocked={editing.id === currentId || isLastAdmin(editing)}
          errorMessage={mutation.error}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      </fieldset>
    </div>
  );
}

export default Staff;

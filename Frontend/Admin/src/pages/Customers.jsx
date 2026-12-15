import { useState } from "react";
import CustomerTable from "../components/customers/CustomerTable";
import CustomerDetail from "../components/customers/CustomerDetail";
import CustomerForm from "../components/customers/CustomerForm";
import {
  initialCustomers,
  currentRole,
  rolePermissions,
  PAGE_SIZE,
} from "../data/customersData";

function Customers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(initialCustomers[0].id);
  const [editing, setEditing] = useState(false);

  // TÌM KIẾM, LỌC, PHÂN TRANG
  const keyword = search.trim().toLowerCase();
  const filtered = customers.filter(
    (c) =>
      `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(keyword) &&
      (status === "all" || (status === "locked") === c.locked),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const selected = customers.find((c) => c.id === selectedId);

  // CẬP NHẬT, KHÓA / MỞ KHÓA
  const can = (action) => rolePermissions[currentRole].includes(action);
  const save = (data) => {
    setCustomers(customers.map((c) => (c.id === data.id ? data : c)));
    setEditing(false);
  };
  const toggleLock = () => {
    const action = selected.locked ? "Mở khóa" : "Khóa";
    if (window.confirm(`${action} tài khoản của ${selected.name}?`))
      save({ ...selected, locked: !selected.locked });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">KHÁCH HÀNG</p>
        <h1 className="text-2xl font-bold">Danh sách khách hàng</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <CustomerTable
          customers={rows}
          selectedId={selectedId}
          onSelect={setSelectedId}
          search={search}
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          status={status}
          onStatus={(value) => {
            setStatus(value);
            setPage(1);
          }}
          page={currentPage}
          totalPages={totalPages}
          onPage={setPage}
        />
        <CustomerDetail
          customer={selected}
          can={can}
          onEdit={() => setEditing(true)}
          onToggleLock={toggleLock}
        />
      </div>

      {editing && (
        <CustomerForm
          customer={selected}
          others={customers.filter((c) => c.id !== selectedId)}
          onSave={save}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}

export default Customers;

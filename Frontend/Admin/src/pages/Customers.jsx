import { useState } from "react";
import CustomerTable from "../components/customers/CustomerTable";
import CustomerDetail from "../components/customers/CustomerDetail";
import CustomerForm from "../components/customers/CustomerForm";
import { PAGE_SIZE } from "../data/customersData";
import { all, request, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { dateTime } from "../orderData";

const customerRow = (c) => ({
  id: c.id, name: c.fullName, email: c.email, phone: c.phone || "", address: c.address || "",
  locked: !c.isActive, orders: [], orderCount: c._count?.orders ?? 0,
});

function Customers() {
  const resource = useResource(async () => {
    const [customers, orders] = await Promise.all([all("/users", { role: "CUSTOMER" }), all("/orders/admin/all")]);
    const ordersByCustomer = Map.groupBy(orders, (order) => order.userId);
    return customers.map((c) => {
      const purchases = ordersByCustomer.get(c.id) || [];
      return { ...customerRow(c), spent: purchases.reduce((sum, order) =>
        sum + (order.status === "COMPLETED" ? order.totalAmount : 0), 0),
        orders: purchases.map((order) => ({ code: order.orderNumber, date: dateTime(order.createdAt), total: order.totalAmount })),
      };
    });
  });
  const mutation = useMutation(resource.reload);
  const customers = resource.data || [];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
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

  const can = () => !mutation.busy;
  const save = (data) => mutation.run(() => request("/users/" + data.id, "PATCH", {
    fullName: data.name, phone: data.phone, address: data.address,
  }), () => setEditing(false));

  const toggleLock = () => {
    const action = selected.locked ? "Mở khóa" : "Khóa";
    if (window.confirm(action + " tài khoản của " + selected.name + "?")) {
      mutation.run(() => request("/users/" + selected.id, "PATCH", { isActive: selected.locked }));
    }
  };

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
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
        {selected && <CustomerDetail
          customer={selected}
          can={can}
          onEdit={() => setEditing(true)}
          onToggleLock={toggleLock}
        />}
      </div>

      {editing && selected && (
        <CustomerForm
          customer={selected}
          others={customers.filter((c) => c.id !== selectedId)}
          onSave={save}
          busy={mutation.busy}
          errorMessage={mutation.error}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}

export default Customers;

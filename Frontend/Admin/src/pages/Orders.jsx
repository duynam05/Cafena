import { all, request, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { useMemo, useState } from "react";

import { toOrder } from "../orderData";

import OrdersHeader from "../components/orders/OrdersHeader";
import OrderFilters from "../components/orders/OrderFilters";
import OrderTable from "../components/orders/OrderTable";
import OrderDetails from "../components/orders/OrderDetails";

function Orders() {
  const resource = useResource(() => all("/orders/admin/all"));
  const mutation = useMutation(resource.reload);
  const orders = useMemo(() => (resource.data || []).map(toOrder), [resource.data]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // CÁC GIÁ TRỊ BỘ LỌC
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả trạng thái");
  const [paymentFilter, setPaymentFilter] = useState("Mọi phương thức");

  // LỌC DANH SÁCH ĐƠN HÀNG
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === "Tất cả trạng thái" || order.status === statusFilter;

      const matchPayment =
        paymentFilter === "Mọi phương thức" || order.payment === paymentFilter;

      const matchDate =
        !date ||
        order.dateKey === date;

      return matchSearch && matchStatus && matchPayment && matchDate;
    });
  }, [orders, search, date, statusFilter, paymentFilter]);

  // LẤY ĐƠN HÀNG ĐANG ĐƯỢC CHỌN
  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) || null;

  const updateOrderStatus = (status) => {
    if (!selectedOrder || mutation.busy) return;
    const note = status === "CANCELLED" ? window.prompt("Nhập lý do hủy đơn")?.trim() : undefined;
    if (status === "CANCELLED" && !note) return;
    mutation.run(() => request("/orders/admin/" + encodeURIComponent(selectedOrder.id) + "/status", "PATCH", { status, note }));
  };

  return (
    <div className="space-y-4">
      <ApiStatus resource={resource} mutation={mutation} />
      {/* TIÊU ĐỀ TRANG */}
      <OrdersHeader filteredOrders={filteredOrders} />

      {/* BỘ LỌC */}
      <OrderFilters
        search={search}
        setSearch={setSearch}
        date={date}
        setDate={setDate}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        paymentFilter={paymentFilter}
        setPaymentFilter={setPaymentFilter}
      />

      {/* DANH SÁCH VÀ CHI TIẾT ĐƠN HÀNG */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
        <OrderTable
          filteredOrders={filteredOrders}
          selectedOrderId={selectedOrderId}
          setSelectedOrderId={setSelectedOrderId}
        />

        <OrderDetails
          selectedOrder={selectedOrder}
          updateOrderStatus={updateOrderStatus}
          busy={mutation.busy}
        />
      </div>
    </div>
  );
}

export default Orders;

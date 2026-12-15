import { useMemo, useState } from "react";

import { initialOrders } from "../data/ordersData";

import OrdersHeader from "../components/orders/OrdersHeader";
import OrderFilters from "../components/orders/OrderFilters";
import OrderTable from "../components/orders/OrderTable";
import OrderDetails from "../components/orders/OrderDetails";

function Orders() {
  // DỮ LIỆU ĐƠN HÀNG
  const [orders, setOrders] = useState(initialOrders);

  // ĐƠN HÀNG ĐANG ĐƯỢC CHỌN
  const [selectedOrderId, setSelectedOrderId] = useState(
    initialOrders[0]?.id || null,
  );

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
        order.date.startsWith(
          `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`,
        );

      return matchSearch && matchStatus && matchPayment && matchDate;
    });
  }, [orders, search, date, statusFilter, paymentFilter]);

  // LẤY ĐƠN HÀNG ĐANG ĐƯỢC CHỌN
  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) || null;

  // CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
  const updateOrderStatus = (newStatus) => {
    if (!selectedOrder) return;

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === selectedOrder.id
          ? {
              ...order,
              status: newStatus,
              history: [
                ...order.history,
                {
                  action: `Cập nhật trạng thái: ${newStatus}`,
                  time: new Date().toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                },
              ],
            }
          : order,
      ),
    );
  };

  return (
    <div className="space-y-4">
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
        />
      </div>
    </div>
  );
}

export default Orders;

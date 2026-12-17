import { useMemo, useState } from "react";

import { initialInvoices } from "../data/invoicesData";
import { initialOrders } from "../data/ordersData";

import InvoicesHeader from "../components/invoices/InvoicesHeader";
import InvoiceTable from "../components/invoices/InvoiceTable";
import InvoicePreview from "../components/invoices/InvoicePreview";

function Invoices() {
  const [invoices, setInvoices] = useState(initialInvoices);

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(
    initialInvoices[0]?.id || null,
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tất cả trạng thái");

  // LỌC HÓA ĐƠN
  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const keyword = search.toLowerCase().trim();

      const matchSearch =
        invoice.id.toLowerCase().includes(keyword) ||
        invoice.orderId.toLowerCase().includes(keyword) ||
        invoice.customer.toLowerCase().includes(keyword);

      const matchStatus =
        statusFilter === "Tất cả trạng thái" || invoice.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [invoices, search, statusFilter]);

  // TÌM HÓA ĐƠN ĐANG ĐƯỢC CHỌN
  const selectedInvoice =
    invoices.find((item) => item.id === selectedInvoiceId) || null;

  // TẠO HÓA ĐƠN TỪ ĐƠN HÀNG CHƯA CÓ HÓA ĐƠN
  const createInvoiceFromOrder = () => {
    const availableOrder = initialOrders.find(
      (order) => !invoices.some((invoice) => invoice.orderId === order.id),
    );

    if (!availableOrder) {
      window.alert("Không còn đơn hàng mẫu nào chưa tạo hóa đơn.");
      return;
    }

    const invoiceNumbers = invoices.map((item) =>
      Number(item.id.split("-").pop()),
    );

    const nextNumber = Math.max(0, ...invoiceNumbers) + 1;

    const newInvoice = {
      id: `HD-2026-${String(nextNumber).padStart(4, "0")}`,
      orderId: availableOrder.id,
      customer: availableOrder.customer,
      taxCode: "0314829102",
      date: availableOrder.date.split(" ")[0],
      status: "Chờ thanh toán",
      items: [
        {
          name: "Sản phẩm từ đơn hàng",
          quantity: 1,
          total: availableOrder.total,
        },
      ],
      shippingFee: 0,
      total: availableOrder.total,
    };

    setInvoices((currentInvoices) => [newInvoice, ...currentInvoices]);

    setSelectedInvoiceId(newInvoice.id);
    setSearch("");
    setStatusFilter("Tất cả trạng thái");
  };

  return (
    <div className="space-y-5">
      {/* TIÊU ĐỀ */}
      <InvoicesHeader onCreate={createInvoiceFromOrder} />

      {/* DANH SÁCH VÀ XEM TRƯỚC HÓA ĐƠN */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <InvoiceTable
            invoices={filteredInvoices}
            selectedInvoiceId={selectedInvoiceId}
            setSelectedInvoiceId={setSelectedInvoiceId}
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
          />
        </div>

        <div className="xl:col-span-1">
          <InvoicePreview invoice={selectedInvoice} />
        </div>
      </div>
    </div>
  );
}

export default Invoices;

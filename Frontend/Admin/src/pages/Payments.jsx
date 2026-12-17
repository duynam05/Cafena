import { useMemo, useState } from "react";

import { all, request, useMutation, useResource } from "../api";
import { dateTime, methods } from "../orderData";
import ApiStatus from "../components/ApiStatus";

const statuses = { PENDING: "Chờ đối soát", SUCCESS: "Đã khớp", FAILED: "Thất bại", CANCELLED: "Đã hủy", REFUNDED: "Đã hoàn tiền" };
const refundStatus = { PENDING: "Chờ duyệt", APPROVED: "Đã duyệt", COMPLETED: "Đã hoàn tiền", REJECTED: "Từ chối" };

import PaymentsHeader from "../components/payments/PaymentsHeader";
import PaymentStats from "../components/payments/PaymentStats";
import PaymentTransactions from "../components/payments/PaymentTransactions";
import RefundRequests from "../components/payments/RefundRequests";

function Payments() {
  const resource = useResource(async () => {
    const [transactions, refunds] = await Promise.all([
      all("/payments/admin/transactions"), all("/payments/admin/refunds"),
    ]);
    return { transactions: transactions.map((item) => ({
      id: item.transactionRef, orderId: item.order.orderNumber, method: methods[item.paymentMethod] || item.paymentMethod,
      amount: item.amount, status: statuses[item.status], date: dateTime(item.createdAt),
      confirmable: item.paymentMethod === "BANK_TRANSFER" && item.status === "PENDING",
    })), refunds: refunds.map((item) => ({
      id: item.id, orderId: item.order.orderNumber, customer: item.user.fullName, reason: item.reason,
      amount: item.amount, status: refundStatus[item.status], date: dateTime(item.processedAt),
    })) };
  });
  const mutation = useMutation(resource.reload);
  const { transactions = [], refunds = [] } = resource.data || {};

  const [methodFilter, setMethodFilter] = useState("Tất cả phương thức");

  const [statusFilter, setStatusFilter] = useState("Tất cả trạng thái");

  // Lọc giao dịch thanh toán
  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchMethod =
        methodFilter === "Tất cả phương thức" || item.method === methodFilter;

      const matchStatus =
        statusFilter === "Tất cả trạng thái" || item.status === statusFilter;

      return matchMethod && matchStatus;
    });
  }, [transactions, methodFilter, statusFilter]);

  const confirmTransaction = (reference) => {
    if (!window.confirm("Xác nhận đã nhận tiền chuyển khoản cho " + reference + "?")) return;
    mutation.run(() => request("/payments/admin/bank-transfer/" + encodeURIComponent(reference) + "/confirm", "POST", {}));
  };

  const processRefund = (id, status) => {
    const prompt = { APPROVED: "Duyệt yêu cầu hoàn tiền?", REJECTED: "Từ chối yêu cầu hoàn tiền?", COMPLETED: "Xác nhận đã hoàn tất việc chuyển tiền cho khách?" };
    if (!window.confirm(prompt[status])) return;
    mutation.run(() => request("/payments/admin/refunds/" + id, "PATCH", { status }));
  };

  return (
    <div className="space-y-4">
      <ApiStatus resource={resource} mutation={mutation} />
      <fieldset disabled={mutation.busy} className="space-y-4">
      {/* TIÊU ĐỀ VÀ THAO TÁC */}
      <PaymentsHeader
        transactions={filteredTransactions}
      />

      {/* THỐNG KÊ THANH TOÁN */}
      <PaymentStats transactions={transactions} />

      {/* GIAO DỊCH VÀ YÊU CẦU HOÀN TIỀN */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PaymentTransactions
            transactions={filteredTransactions}
            methodFilter={methodFilter}
            setMethodFilter={setMethodFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onConfirm={confirmTransaction}
          />
        </div>

        <div className="xl:col-span-1">
          <RefundRequests
            refunds={refunds}
            onApprove={(id) => processRefund(id, "APPROVED")}
            onComplete={(id) => processRefund(id, "COMPLETED")}
            onReject={(id) => processRefund(id, "REJECTED")}
          />
        </div>
      </div>
      </fieldset>
    </div>
  );
}

export default Payments;

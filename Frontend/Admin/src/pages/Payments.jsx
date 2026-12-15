import { useMemo, useState } from "react";

import { initialTransactions, initialRefunds } from "../data/paymentsData";

import PaymentsHeader from "../components/payments/PaymentsHeader";
import PaymentStats from "../components/payments/PaymentStats";
import PaymentTransactions from "../components/payments/PaymentTransactions";
import RefundRequests from "../components/payments/RefundRequests";

function Payments() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [refunds, setRefunds] = useState(initialRefunds);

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

  // Xác nhận một giao dịch
  const confirmTransaction = (transactionId) => {
    setTransactions((currentTransactions) =>
      currentTransactions.map((item) =>
        item.id === transactionId ? { ...item, status: "Đã khớp" } : item,
      ),
    );
  };

  // Đối soát tất cả giao dịch đang chờ
  const reconcileAll = () => {
    setTransactions((currentTransactions) =>
      currentTransactions.map((item) =>
        item.status === "Chờ đối soát" ? { ...item, status: "Đã khớp" } : item,
      ),
    );
  };

  // Duyệt yêu cầu hoàn tiền
  const approveRefund = (refundId) => {
    setRefunds((currentRefunds) =>
      currentRefunds.map((item) =>
        item.id === refundId ? { ...item, status: "Đã hoàn tiền" } : item,
      ),
    );
  };

  // Từ chối yêu cầu hoàn tiền
  const rejectRefund = (refundId) => {
    setRefunds((currentRefunds) =>
      currentRefunds.map((item) =>
        item.id === refundId ? { ...item, status: "Từ chối" } : item,
      ),
    );
  };

  return (
    <div className="space-y-4">
      {/* TIÊU ĐỀ VÀ THAO TÁC */}
      <PaymentsHeader
        onReconcile={reconcileAll}
        transactions={filteredTransactions}
      />

      {/* THỐNG KÊ THANH TOÁN */}
      <PaymentStats />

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
            onApprove={approveRefund}
            onReject={rejectRefund}
          />
        </div>
      </div>
    </div>
  );
}

export default Payments;

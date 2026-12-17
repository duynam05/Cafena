function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " đ";
}

function PaymentStats({ transactions }) {
  const paymentStats = [...new Set(transactions.map((item) => item.method))].map((method) => ({
    title: method, color: "text-emerald-700", percentage: "Giao dịch thành công",
    amount: transactions.filter((item) => item.method === method && item.status === "Đã khớp")
      .reduce((sum, item) => sum + item.amount, 0),
  }));
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {paymentStats.map((item) => (
        <div
          key={item.title}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p className="text-xs font-semibold text-slate-500">{item.title}</p>

          <p className={`mt-1 text-xl font-bold ${item.color}`}>
            {formatCurrency(item.amount)}
          </p>

          <p className="mt-1 text-xs text-slate-500">{item.percentage}</p>
        </div>
      ))}
    </div>
  );
}

export default PaymentStats;

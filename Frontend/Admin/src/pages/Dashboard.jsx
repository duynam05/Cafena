import { useState } from "react";
import PageHeader from "../components/dashboard/PageHeader";
import StatisticsCards from "../components/dashboard/StatisticsCards";
import RevenueChart from "../components/dashboard/RevenueChart";
import OrderStatus from "../components/dashboard/OrderStatus";
import BestProducts from "../components/dashboard/BestProducts";
import CategoryRevenue from "../components/dashboard/CategoryRevenue";
import QuickActions from "../components/dashboard/QuickActions";
import ApiStatus from "../components/ApiStatus";
import { all, request, useResource } from "../api";
import { orderLabels } from "../orderData";
import { statistics as cardStyles, quickActions as actionStyles } from "../data/dashboardData";

const dateKey = (date) => new Date(date).toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
const money = (amount) => amount.toLocaleString("vi-VN") + " ₫";
const colors = ["bg-emerald-500", "bg-blue-500", "bg-orange-500", "bg-violet-500", "bg-teal-500", "bg-red-500"];
const dayMs = 86400000;

function report(data, range) {
  const { overview, orders, products, pendingTransfers, stock } = data;
  const today = Date.parse(dateKey(Date.now()));
  const days = range === "thisMonth" ? new Date(today).getUTCDate() : { today: 1, week: 7, month: 30 }[range];
  const start = today - (days - 1) * dayMs;
  const rangeOrders = orders.filter((order) => Date.parse(dateKey(order.createdAt)) >= start);
  const completed = rangeOrders.filter((order) => order.status === "COMPLETED");
  const amounts = new Map();
  const sales = new Map();
  const categories = new Map();
  const productMap = new Map(products.map((product) => [product.ProductID, product]));
  for (const order of orders) {
    if (order.status !== "COMPLETED") continue;
    const key = dateKey(order.createdAt);
    amounts.set(key, (amounts.get(key) || 0) + order.totalAmount);
  }
  for (const order of completed) {
    for (const item of order.items) {
      const sale = sales.get(item.productId) || { name: item.productName, quantity: 0, total: 0 };
      sale.quantity += item.quantity;
      sale.total += item.price * item.quantity;
      sales.set(item.productId, sale);
      const category = productMap.get(item.productId)?.category?.name || "Chưa phân loại";
      categories.set(category, (categories.get(category) || 0) + item.price * item.quantity);
    }
  }
  const revenue = completed.reduce((sum, order) => sum + order.totalAmount, 0);
  const gross = Array.from(categories.values()).reduce((sum, amount) => sum + amount, 0);
  const values = [money(revenue), rangeOrders.length, overview.totalCustomers, overview.totalProducts];
  const notes = ["Đơn hoàn thành trong kỳ", "Trong kỳ", "Tổng khách hàng", "Toàn bộ danh mục bán hàng"];
  const counts = [orders.filter((order) => order.status === "PENDING").length, pendingTransfers, stock.lowStockCount];
  return {
    statistics: cardStyles.map((card, index) => ({
      ...card, title: index === 3 ? "SẢN PHẨM" : card.title, value: values[index].toLocaleString("vi-VN"), change: notes[index],
    })),
    chart: Array.from({ length: days }, (_, index) => {
      const time = start + index * dayMs;
      const key = dateKey(time);
      return { day: key.slice(5), current: (amounts.get(key) || 0) / 1e6,
        previous: (amounts.get(dateKey(time - days * dayMs)) || 0) / 1e6 };
    }),
    statuses: Object.entries(orderLabels).map(([status, name], index) => {
      const value = rangeOrders.filter((order) => order.status === status).length;
      return { name, value, color: colors[index], percent: rangeOrders.length ? Math.round(value / rangeOrders.length * 100) : 0 };
    }),
    best: Array.from(sales.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5)
      .map((item) => ({ name: item.name, detail: item.quantity + " sản phẩm đã bán", revenue: money(item.total) })),
    categories: Array.from(categories, ([name, total], index) => ({
      name, revenue: money(total), percent: gross ? Math.round(total / gross * 100) : 0, color: colors[index % colors.length],
    })),
    actions: actionStyles.map((item, index) => ({ ...item, count: String(counts[index]) })),
  };
}

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState("today");
  const resource = useResource(async () => {
    const [overview, orders, products, transactions, stock] = await Promise.all([
      request("/statistics/overview"), all("/orders/admin/all"), all("/products"),
      request("/payments/admin/transactions?status=PENDING&paymentMethod=BANK_TRANSFER&limit=1"),
      request("/inventory/overview"),
    ]);
    return { overview, orders, products, pendingTransfers: transactions.meta.totalItems, stock };
  });
  const current = resource.data && report(resource.data, timeRange);
  return (
    <div className="space-y-6">
      <PageHeader timeRange={timeRange} setTimeRange={setTimeRange} />
      <ApiStatus resource={resource} />
      {current && <>
        <QuickActions quickActions={current.actions} />
        <StatisticsCards statistics={current.statistics} />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <RevenueChart currentChartData={current.chart} />
          <OrderStatus orderStatuses={current.statuses} />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <BestProducts bestProducts={current.best} />
          <CategoryRevenue categoryRevenue={current.categories} />
        </div>
      </>}
    </div>
  );
}

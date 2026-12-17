import { X as ActionX } from "lucide-react";
import { statusLabels } from "../../data/reviewsData";

function ReviewDetail({ review: r, onClose }) {
  const rows = [
    ["Sản phẩm", r.product],
    ["Khách hàng", `${r.customer} (${r.email})`],
    ["Số sao", `${r.rating}/5`],
    ["Ngày đánh giá", r.date],
    [
      "Xác nhận mua",
      r.order
        ? `Đã mua, đơn ${r.order} ngày ${r.orderDate}`
        : "Chưa có thông tin đơn trong phản hồi API",
    ],
    ["Trạng thái", statusLabels[r.status]],
    ["Nội dung", r.content],
    ["Phản hồi", r.reply || "Chưa phản hồi"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">Chi tiết đánh giá</h2>
        <dl className="space-y-3">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 text-right">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Đóng"} title={"Đóng"}><ActionX size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

export default ReviewDetail;

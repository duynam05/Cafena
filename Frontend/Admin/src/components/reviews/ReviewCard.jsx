import { useState } from "react";
import { statusLabels, statusStyles } from "../../data/reviewsData";

function ReviewCard({ review: r, can, onUpdate, onDelete, onView }) {
  const [reply, setReply] = useState(r.reply);
  const button = "rounded-lg border border-slate-200 px-4 py-2";
  const text = reply.trim();

  return (
    <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-bold">{r.product}</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${r.order ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}
        >
          {r.order
            ? `Đã xác nhận mua hàng (${r.order})`
            : "Chưa xác nhận mua hàng"}
        </span>
        <span
          className={`ml-auto rounded-full px-3 py-1 text-xs ${statusStyles[r.status]}`}
        >
          {statusLabels[r.status]}
        </span>
      </div>
      <p className="text-amber-700">
        {"★".repeat(r.rating)}
        {"☆".repeat(5 - r.rating)} ({r.rating}/5) · {r.customer} · {r.date}
      </p>
      <p>{r.content}</p>
      <button onClick={onView} className="text-blue-600">
        Xem chi tiết
      </button>
      <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3">
        {can("reply") && (
          <input
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Nhập phản hồi của Cafena..."
            className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
          />
        )}
        {r.status !== "approved" && can("approve") && (
          <button
            onClick={() =>
              onUpdate({
                status: "approved",
                ...(can("reply") && { reply: text }),
              })
            }
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white"
          >
            {r.status === "hidden" ? "Duyệt lại" : "Duyệt & Phản hồi"}
          </button>
        )}
        {can("reply") && (
          <button
            onClick={() => onUpdate({ reply: text })}
            disabled={text === r.reply}
            className={`${button} disabled:opacity-40`}
          >
            Lưu phản hồi
          </button>
        )}
        {r.status !== "hidden" && can("hide") && (
          <button
            onClick={() => onUpdate({ status: "hidden" })}
            className={button}
          >
            Ẩn
          </button>
        )}
        {can("delete") && (
          <button
            onClick={onDelete}
            className="rounded-lg bg-red-50 px-4 py-2 text-red-700"
          >
            Xóa vi phạm
          </button>
        )}
      </div>
    </article>
  );
}

export default ReviewCard;

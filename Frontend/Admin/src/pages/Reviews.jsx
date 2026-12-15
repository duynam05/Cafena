import { useState } from "react";
import ReviewFilters from "../components/reviews/ReviewFilters";
import ReviewCard from "../components/reviews/ReviewCard";
import ReviewDetail from "../components/reviews/ReviewDetail";
import {
  initialReviews,
  currentRole,
  rolePermissions,
} from "../data/reviewsData";

function Reviews() {
  const [reviews, setReviews] = useState(initialReviews);
  const [filters, setFilters] = useState({
    search: "",
    rating: "all",
    status: "pending",
  });
  const [viewingId, setViewingId] = useState(null);

  // TÌM KIẾM VÀ LỌC
  const keyword = filters.search.trim().toLowerCase();
  const filtered = reviews.filter(
    (r) =>
      `${r.product} ${r.content}`.toLowerCase().includes(keyword) &&
      (filters.rating === "all" || r.rating === Number(filters.rating)) &&
      (filters.status === "all" || r.status === filters.status),
  );
  const viewing = reviews.find((r) => r.id === viewingId);

  // DUYỆT, ẨN, PHẢN HỒI, XÓA
  const can = (action) => rolePermissions[currentRole].includes(action);
  const update = (id, changes) =>
    setReviews(reviews.map((r) => (r.id === id ? { ...r, ...changes } : r)));
  const remove = (id) => {
    if (window.confirm("Xóa đánh giá vi phạm này?"))
      setReviews(reviews.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">KHÁCH HÀNG</p>
        <h1 className="text-2xl font-bold">Đánh giá sản phẩm</h1>
      </div>

      <ReviewFilters filters={filters} onChange={setFilters} />

      {filtered.map((r) => (
        <ReviewCard
          key={r.id}
          review={r}
          can={can}
          onView={() => setViewingId(r.id)}
          onUpdate={(changes) => update(r.id, changes)}
          onDelete={() => remove(r.id)}
        />
      ))}
      {!filtered.length && (
        <p className="p-8 text-center text-slate-500">
          Không có đánh giá phù hợp.
        </p>
      )}

      {viewing && (
        <ReviewDetail review={viewing} onClose={() => setViewingId(null)} />
      )}
    </div>
  );
}

export default Reviews;

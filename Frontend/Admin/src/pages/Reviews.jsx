import { useState } from "react";
import ReviewFilters from "../components/reviews/ReviewFilters";
import ReviewCard from "../components/reviews/ReviewCard";
import ReviewDetail from "../components/reviews/ReviewDetail";
import { all, query, request, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { dateTime } from "../orderData";

function Reviews() {
  const resource = useResource(() => all("/reviews/admin/all"));
  const mutation = useMutation(resource.reload);
  const reviews = (resource.data || []).map((r) => ({
    id: r.id, product: r.product.ProductName, customer: r.user.fullName, email: r.user.email,
    content: r.comment || "", date: dateTime(r.createdAt), rating: r.rating,
    status: r.isApproved ? "approved" : "hidden", reply: r.adminReply || "",
  }));
  const [filters, setFilters] = useState({
    search: "",
    rating: "all",
    status: "all",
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

  const can = (action) => ["approve", "hide", "reply"].includes(action);
  const update = (id, changes) => mutation.run(async () => {
    const path = "/reviews/admin/" + id;
    if (changes.reply) await request(path + "/reply", "PATCH", { adminReply: changes.reply });
    if (changes.status) await request(query(path + "/status", { isApproved: changes.status === "approved" }), "PATCH");
  });

  return (
    <div className="space-y-5">
      <ApiStatus resource={resource} mutation={mutation} />
      <fieldset disabled={mutation.busy} className="space-y-5">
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
      </fieldset>
    </div>
  );
}

export default Reviews;

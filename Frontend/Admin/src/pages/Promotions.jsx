import { useState } from "react";
import PromotionsHeader from "../components/promotions/PromotionsHeader";
import PromotionTable from "../components/promotions/PromotionTable";
import PromotionDetail from "../components/promotions/PromotionDetail";
import PromotionForm from "../components/promotions/PromotionForm";
import { statusStyles, getStatus } from "../data/promotionsData";
import { all, query, request, session, useMutation, useResource } from "../api";
import ApiStatus from "../components/ApiStatus";
import { dateTime } from "../orderData";

const types = { PERCENTAGE: "percent", FIXED_AMOUNT: "fixed", FREE_SHIPPING: "shipping" };
const targets = { ALL: "Tất cả khách hàng", NEW_CUSTOMER: "Khách mới",
  SPECIFIC_USERS: "Khách chỉ định", SPECIFIC_CATEGORIES: "Danh mục chỉ định", SPECIFIC_PRODUCTS: "Sản phẩm chỉ định" };
const toPromotion = (p) => ({
  id: p.id, code: p.code, name: p.description || "", type: types[p.discountType], value: p.discountValue,
  maxDiscount: p.maxDiscountAmount ?? 0, minOrder: p.minOrderAmount, start: p.startDate?.slice(0, 10) || "",
  end: p.endDate?.slice(0, 10) || "", audience: targets[p.targetType], limit: p.usageLimit ?? "",
  used: p.usedCount, perCustomer: p.maxUsagePerUser, paused: !p.isActive,
});

function Promotions() {
  const resource = useResource(() => all("/promotions/admin"));
  const promotions = (resource.data || []).map(toPromotion);
  const mutation = useMutation(resource.reload);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(null); // null: đóng, "new": tạo, object: sửa

  const can = (action) => action !== "delete" || session()?.user.role === "ADMIN";
  const text = keyword.trim().toLowerCase();
  const filtered = promotions.filter(
    (p) =>
      `${p.code} ${p.name}`.toLowerCase().includes(text) &&
      (status === "all" || getStatus(p) === status),
  );
  const selected = promotions.find((p) => p.id === selectedId) || promotions[0];

  const usage = useResource(async () => {
    if (!selected) return [];
    const path = "/promotions/admin/" + selected.id + "/usages";
    const items = [];
    for (let page = 1; ; page += 1) {
      const { usages } = await request(query(path, { page, limit: 100 }));
      items.push(...usages.items);
      if (page >= usages.meta.totalPages) return items;
    }
  }, selected?.id || "");

  const update = (id, changes) => mutation.run(() => request(
    query("/promotions/admin/" + id + "/status", { isActive: !changes.paused }), "PATCH",
  ));

  const save = (data) => mutation.run(() => request(
    editing === "new" ? "/promotions/admin" : "/promotions/admin/" + data.id,
    editing === "new" ? "POST" : "PATCH",
    { code: data.code, description: data.name, discountType: Object.keys(types).find((key) => types[key] === data.type),
      discountValue: data.value, maxDiscountAmount: data.maxDiscount || null, minOrderAmount: data.minOrder,
      startDate: data.start || undefined, endDate: data.end || null,
      usageLimit: data.limit === "" ? null : data.limit, maxUsagePerUser: data.perCustomer,
      targetType: Object.keys(targets).find((key) => targets[key] === data.audience) },
  ), (saved) => { setSelectedId(saved.id); setEditing(null); });

  const remove = (p) => {
    if (window.confirm("Xóa mã " + p.code + "?")) mutation.run(() => request("/promotions/admin/" + p.id, "DELETE"));
  };

  return (
    <div>
      <ApiStatus resource={resource} mutation={mutation} />
      <fieldset disabled={mutation.busy}>
      <PromotionsHeader
        canCreate={can("create")}
        onCreate={() => setEditing("new")}
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="h-fit min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex gap-3 p-5">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã giảm giá hoặc tên chương trình..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3"
            >
              <option value="all">Tất cả trạng thái</option>
              {Object.keys(statusStyles).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <PromotionTable
            promotions={filtered}
            selectedId={selected?.id}
            can={can}
            onSelect={setSelectedId}
            onEdit={setEditing}
            onDelete={remove}
            onToggle={(id) =>
              update(id, {
                paused: !promotions.find((p) => p.id === id).paused,
              })
            }
          />
        </section>

        {selected && <div className="space-y-2">
          <ApiStatus resource={usage} />
          <PromotionDetail promotion={{
            ...selected, history: (usage.data || []).map((item) => ({
              order: item.order.orderNumber, discount: item.discountAmount, date: dateTime(item.usedAt),
            })),
            revenue: usage.data?.filter((item) => item.order.status === "COMPLETED")
              .reduce((sum, item) => sum + item.order.totalAmount, 0),
          }} />
        </div>}
      </div>

      {editing && (
        <PromotionForm
          initial={editing === "new" ? null : editing}
          onSave={save}
          errorMessage={mutation.error}
          onClose={() => setEditing(null)}
          existingCodes={promotions
            .filter((p) => p.id !== editing.id)
            .map((p) => p.code)}
        />
      )}
      </fieldset>
    </div>
  );
}

export default Promotions;

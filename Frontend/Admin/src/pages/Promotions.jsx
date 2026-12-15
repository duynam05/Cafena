import { useState } from "react";
import PromotionsHeader from "../components/promotions/PromotionsHeader";
import PromotionTable from "../components/promotions/PromotionTable";
import PromotionDetail from "../components/promotions/PromotionDetail";
import PromotionForm from "../components/promotions/PromotionForm";
import {
  initialPromotions,
  currentRole,
  rolePermissions,
  statusStyles,
  getStatus,
} from "../data/promotionsData";

function Promotions() {
  const [promotions, setPromotions] = useState(initialPromotions);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState(initialPromotions[0]?.id);
  const [editing, setEditing] = useState(null); // null: đóng, "new": tạo, object: sửa

  const can = (action) => rolePermissions[currentRole].includes(action);
  const text = keyword.trim().toLowerCase();
  const filtered = promotions.filter(
    (p) =>
      `${p.code} ${p.name}`.toLowerCase().includes(text) &&
      (status === "all" || getStatus(p) === status),
  );
  const selected = promotions.find((p) => p.id === selectedId) || promotions[0];

  const update = (id, changes) =>
    setPromotions((list) =>
      list.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    );

  const save = (data) => {
    if (editing === "new") {
      const id = Date.now();
      setPromotions((list) => [
        ...list,
        {
          ...data,
          id,
          used: 0,
          paused: false,
          revenue: 0,
          conversion: 0,
          history: [],
        },
      ]);
      setSelectedId(id);
    } else update(data.id, data);
    setEditing(null);
  };

  const remove = (p) => {
    if (window.confirm(`Xóa mã ${p.code}?`))
      setPromotions((list) => list.filter((x) => x.id !== p.id));
  };

  return (
    <div>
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

        {selected && (
          <PromotionDetail
            promotion={selected}
            canEdit={can("edit")}
            onChange={(c) => update(selected.id, c)}
          />
        )}
      </div>

      {editing && (
        <PromotionForm
          initial={editing === "new" ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
          existingCodes={promotions
            .filter((p) => p.id !== editing.id)
            .map((p) => p.code)}
        />
      )}
    </div>
  );
}

export default Promotions;

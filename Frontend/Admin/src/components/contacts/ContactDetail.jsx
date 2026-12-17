import { Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { staff, statusLabels, statusStyles } from "../../data/contactsData";

// Page truyền key theo yêu cầu nên bản nháp tự làm mới khi đổi yêu cầu
function ContactDetail({ contact: c, onSave }) {
  const [draft, setDraft] = useState({
    assignee: c.assignee,
    status: c.status,
    note: c.note,
  });
  const changed =
    draft.assignee !== c.assignee ||
    draft.status !== c.status ||
    draft.note.trim() !== c.note;
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";

  return (
    <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-bold">Chi tiết & Phân công</h2>
      <div className="space-y-1 text-slate-500">
        <p>
          Người gửi: <b className="text-slate-800">{c.name}</b>
        </p>
        <p>
          {c.email} · {c.phone}
        </p>
        <p>Nhận lúc: {c.receivedAt}</p>
      </div>
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        “{c.message}”
      </p>
      <label className="block">
        Phân công nhân viên
        <select
          value={draft.assignee}
          onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}
          className={box}
        >
          <option value="">Chưa phân công</option>
          {staff.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Trạng thái
        <select
          value={draft.status}
          onChange={(e) => setDraft({ ...draft, status: e.target.value })}
          className={`${box} ${statusStyles[draft.status]}`}
        >
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Ghi chú nội bộ
        <textarea
          rows="3"
          value={draft.note}
          onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          placeholder="Đã gửi bảng giá sỉ Q4/2026..."
          className={box}
        />
      </label>
      <button
        onClick={() => onSave({ ...draft, note: draft.note.trim() })}
        disabled={!changed}
        className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white disabled:opacity-40"
       data-admin-action="" aria-label={"Cập nhật trạng thái"} title={"Cập nhật trạng thái"}><ActionSave size={18} aria-hidden="true" /></button>
      <div className="border-t border-slate-200 pt-3 text-slate-500">
        <h3 className="text-xs font-semibold">LỊCH SỬ XỬ LÝ</h3>
        <ul className="mt-2 space-y-1">
          {c.history.map((h, i) => (
            <li key={i}>
              • {h.time}: {h.text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default ContactDetail;

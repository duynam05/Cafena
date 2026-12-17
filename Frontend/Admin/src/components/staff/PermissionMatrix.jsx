import { Save as ActionSave } from "lucide-react";
import { useState } from "react";
import { actions, modules, roles } from "../../data/staffData";

// Page truyền key theo nhân viên và vai trò nên bản nháp tự làm mới khi đổi
function PermissionMatrix({ staff, onSave }) {
  const [draft, setDraft] = useState(staff.permissions);
  const readOnly = staff.role === "admin";
  const dirty = JSON.stringify(draft) !== JSON.stringify(staff.permissions);

  // Bỏ "Xem" thì bỏ luôn các quyền khác, thêm quyền khác thì tự thêm "Xem"
  const toggle = (moduleId, action) => {
    const current = new Set(draft[moduleId]);
    if (current.has(action)) {
      action === "view" ? current.clear() : current.delete(action);
    } else {
      current.add(action).add("view");
    }
    setDraft({
      ...draft,
      [moduleId]: actions.map((a) => a.key).filter((k) => current.has(k)),
    });
  };

  return (
    <section className="h-fit rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          Ma trận phân quyền ({roles[staff.role]}: {staff.name})
        </h2>
        {!readOnly && (
          <button
            onClick={() => onSave(draft)}
            disabled={!dirty}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-40"
           data-admin-action="" aria-label={"Lưu phân quyền"} title={"Lưu phân quyền"}><ActionSave size={18} aria-hidden="true" /></button>
        )}
      </div>
      {readOnly && (
        <p className="mt-2 text-slate-500">
          Admin luôn có toàn quyền ở mọi module, không chỉnh được.
        </p>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-center">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="p-3 text-left">MODULE</th>
              {actions.map((a) => (
                <th key={a.key} className="p-3">
                  {a.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 border-t border-slate-200">
            {modules.map((m) => (
              <tr key={m.id}>
                <td className="whitespace-nowrap p-3 text-left">{m.name}</td>
                {actions.map((a) => (
                  <td key={a.key} className="p-3">
                    <input
                      type="checkbox"
                      checked={draft[m.id].includes(a.key)}
                      disabled={readOnly}
                      onChange={() => toggle(m.id, a.key)}
                      className="h-4 w-4 accent-emerald-700"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-400">
        Giao diện cấu hình, quyền chỉ có hiệu lực khi backend kiểm tra theo các
        giá trị này.
      </p>
    </section>
  );
}

export default PermissionMatrix;

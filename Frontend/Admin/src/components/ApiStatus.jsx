import { RefreshCw as ActionRefreshCw } from "lucide-react";
export default function ApiStatus({ resource, mutation }) {
  const error = mutation?.error || resource?.error;
  if (error) return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
      {error}
      {resource?.error && <button className="ml-3 underline" onClick={resource.reload} data-admin-action="" aria-label={"Thử lại"} title={"Thử lại"}><ActionRefreshCw size={18} aria-hidden="true" /></button>}
    </div>
  );
  if (resource?.loading || mutation?.busy) return (
    <p role="status" className="text-sm text-slate-500">{mutation?.busy ? "Đang lưu…" : "Đang tải dữ liệu…"}</p>
  );
  return null;
}

export function Unavailable({ name }) {
  return <section className="rounded-xl border bg-white p-6">
    <h1 className="text-xl font-bold">{name}</h1>
    <p className="mt-2 text-sm text-slate-600">Máy chủ chưa cung cấp API cho màn hình này.</p>
  </section>;
}

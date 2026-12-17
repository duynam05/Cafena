import { createElement } from "react";
import { X as ActionX, Eye as ActionEye, FilePenLine as ActionFilePenLine, Save as ActionSave, Send as ActionSend } from "lucide-react";
import { useState } from "react";
import PostPreview from "./PostPreview";

function PostForm({ post, categories, onSave, onClose }) {
  const [form, setForm] = useState(post);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const box = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2";
  const button = "rounded-lg border border-slate-200 px-4 py-2";
  const bind = (key) => ({
    className: box,
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  const pickImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)
      return setError("Chỉ nhận ảnh tối đa 2MB.");
    const reader = new FileReader();
    reader.onload = () =>
      setForm((f) => ({ ...f, cover: reader.result, coverName: file.name }));
    reader.readAsDataURL(file);
    setError("");
  };

  const save = (status) => {
    if (!form.title.trim()) return setError("Vui lòng nhập tiêu đề.");
    if (status === "published" && !form.content.trim())
      return setError("Cần có nội dung trước khi xuất bản.");
    onSave({ ...form, title: form.title.trim(), status });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-full w-full max-w-2xl space-y-3 overflow-y-auto rounded-xl bg-white p-6">
        <h2 className="text-lg font-bold">
          {form.id ? "Sửa bài viết" : "Viết bài mới"}
        </h2>
        <label className="block">
          Tiêu đề
          <input {...bind("title")} />
        </label>
        <label className="block">
          Danh mục
          <select {...bind("category")}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          Ảnh bìa
          <input
            type="file"
            accept="image/*"
            onChange={pickImage}
            className={box}
          />
        </label>
        {form.coverName && (
          <p className="flex justify-between text-slate-500">
            {form.coverName}
            <button
              type="button"
              onClick={() => setForm({ ...form, cover: "", coverName: "" })}
              className="text-red-600"
             data-admin-action="" aria-label={"Gỡ ảnh"} title={"Gỡ ảnh"}><ActionX size={18} aria-hidden="true" /></button>
          </p>
        )}
        <label className="block">
          Tóm tắt
          <textarea rows="2" {...bind("summary")} />
        </label>
        <label className="block">
          Nội dung
          <textarea rows="7" {...bind("content")} />
        </label>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />{" "}
          Bài nổi bật
        </label>
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button onClick={onClose} className={button} data-admin-action="" aria-label={"Hủy"} title={"Hủy"}><ActionX size={18} aria-hidden="true" /></button>
          <button onClick={() => setPreview(true)} className={button} data-admin-action="" aria-label={"Xem trước"} title={"Xem trước"}><ActionEye size={18} aria-hidden="true" /></button>
          {form.status !== "published" && (
            <button onClick={() => save("draft")} className={button} data-admin-action="" aria-label={"Lưu nháp"} title={"Lưu nháp"}><ActionFilePenLine size={18} aria-hidden="true" /></button>
          )}
          <button
            onClick={() => save("published")}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white"
           data-admin-action="" aria-label={form.status === "published" ? "Lưu thay đổi" : "Xuất bản"} title={form.status === "published" ? "Lưu thay đổi" : "Xuất bản"}>{createElement(form.status === "published" ? ActionSave : ActionSend, { size: 18, "aria-hidden": true })}</button>
        </div>
      </div>
      {preview && <PostPreview post={form} onClose={() => setPreview(false)} />}
    </div>
  );
}

export default PostForm;

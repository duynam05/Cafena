import { X as ActionX } from "lucide-react";
function PostPreview({ post, onClose }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <article className="max-h-full w-full max-w-2xl space-y-3 overflow-y-auto rounded-xl bg-white p-6">
        {post.cover ? (
          <img
            src={post.cover}
            alt={post.title}
            className="max-h-72 w-full rounded-lg object-cover"
          />
        ) : (
          <div className="rounded-lg bg-slate-100 p-10 text-center text-slate-400">
            {post.coverName || "Chưa có ảnh bìa"}
          </div>
        )}
        <p className="text-xs text-emerald-700">
          {post.category} · {post.updatedAt}
        </p>
        <h2 className="text-2xl font-bold">
          {post.title || "(Chưa có tiêu đề)"}
        </h2>
        {post.summary && (
          <p className="font-semibold text-slate-600">{post.summary}</p>
        )}
        <p className="whitespace-pre-line leading-7">{post.content}</p>
        <div className="text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2"
           data-admin-action="" aria-label={"Đóng xem trước"} title={"Đóng xem trước"}><ActionX size={18} aria-hidden="true" /></button>
        </div>
      </article>
    </div>
  );
}

export default PostPreview;

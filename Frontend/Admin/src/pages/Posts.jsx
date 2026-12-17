import { FolderTree as ActionFolderTree, Plus as ActionPlus } from "lucide-react";
import { useState } from "react";
import PostTable from "../components/posts/PostTable";
import PostForm from "../components/posts/PostForm";
import PostPreview from "../components/posts/PostPreview";
import CategoryManager from "../components/posts/CategoryManager";
import {
  initialPosts,
  initialCategories,
  today,
  PAGE_SIZE,
} from "../data/postsData";

function Posts() {
  const [posts, setPosts] = useState(initialPosts);
  const [categories, setCategories] = useState(initialCategories);
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    status: "all",
  });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [managing, setManaging] = useState(false);

  // TÌM KIẾM, LỌC, PHÂN TRANG
  const keyword = filters.search.trim().toLowerCase();
  const filtered = posts.filter(
    (p) =>
      p.title.toLowerCase().includes(keyword) &&
      (filters.category === "all" || p.category === filters.category) &&
      (filters.status === "all" || p.status === filters.status),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const changeFilters = (value) => {
    setFilters(value);
    setPage(1);
  };

  // BÀI VIẾT
  const createPost = () =>
    setEditing({
      title: "",
      category: categories[0],
      summary: "",
      content: "",
      cover: "",
      coverName: "",
      featured: false,
      status: "draft",
      updatedAt: today(),
    });
  const update = (id, changes) =>
    setPosts(
      posts.map((p) =>
        p.id === id ? { ...p, ...changes, updatedAt: today() } : p,
      ),
    );
  const save = (data) => {
    if (data.id) update(data.id, data);
    else {
      setPosts([{ ...data, id: Date.now() }, ...posts]);
      setPage(1);
    }
    setEditing(null);
  };
  const remove = ({ id, title }) => {
    if (window.confirm(`Xóa bài "${title}"?`))
      setPosts(posts.filter((p) => p.id !== id));
  };

  // DANH MỤC
  const renameCategory = (old, name) => {
    setCategories(categories.map((c) => (c === old ? name : c)));
    setPosts(
      posts.map((p) => (p.category === old ? { ...p, category: name } : p)),
    );
    changeFilters({ ...filters, category: "all" });
  };
  const deleteCategory = (name) => {
    if (categories.length === 1 || posts.some((p) => p.category === name)) {
      return window.alert(
        "Không thể xóa danh mục đang có bài viết hoặc danh mục cuối cùng.",
      );
    }
    setCategories(categories.filter((c) => c !== name));
    changeFilters({ ...filters, category: "all" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            NỘI DUNG & DỊCH VỤ
          </p>
          <h1 className="text-2xl font-bold">Quản lý bài viết</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setManaging(true)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5"
           data-admin-action="" aria-label={"Danh mục"} title={"Danh mục"}><ActionFolderTree size={18} aria-hidden="true" /></button>
          <button
            onClick={createPost}
            className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white"
           data-admin-action="" aria-label={"+ Viết bài mới"} title={"+ Viết bài mới"}><ActionPlus size={18} aria-hidden="true" /></button>
        </div>
      </div>

      <PostTable
        posts={rows}
        categories={categories}
        filters={filters}
        onFilter={changeFilters}
        onPreview={setPreviewing}
        onEdit={setEditing}
        onUpdate={update}
        onDelete={remove}
        page={currentPage}
        totalPages={totalPages}
        onPage={setPage}
      />

      {editing && (
        <PostForm
          post={editing}
          categories={categories}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {previewing && (
        <PostPreview post={previewing} onClose={() => setPreviewing(null)} />
      )}
      {managing && (
        <CategoryManager
          categories={categories}
          onAdd={(name) => setCategories([...categories, name])}
          onRename={renameCategory}
          onDelete={deleteCategory}
          onClose={() => setManaging(false)}
        />
      )}
    </div>
  );
}

export default Posts;

import { LogIn as ActionLogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { request, saveSession, session } from "../api";

const isStaff = (user) => ["ADMIN", "STAFF"].includes(user?.role);

export default function AdminSession({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(session()));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const expire = () => {
      setUser(null);
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    };
    window.addEventListener("cafena-admin-expired", expire);
    if (session()) {
      request("/auth/profile").then((profile) => {
        if (!active) return;
        if (!isStaff(profile)) throw new Error("Tài khoản không có quyền vào trang quản trị.");
        saveSession({ ...session(), user: profile });
        setUser(profile);
      }).catch((problem) => {
        if (active) {
          saveSession(null);
          setError(problem.message);
        }
      }).finally(() => { if (active) setChecking(false); });
    }
    return () => {
      active = false;
      window.removeEventListener("cafena-admin-expired", expire);
    };
  }, []);

  async function login(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      const result = await request("/auth/login", "POST", Object.fromEntries(form));
      if (!isStaff(result.user)) throw new Error("Tài khoản không có quyền vào trang quản trị.");
      saveSession(result);
      setUser(result.user);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try { await request("/auth/logout", "POST"); }
    catch (problem) { setError(problem.message); }
    finally { saveSession(null); setUser(null); }
  }

  if (user) return children(user, logout);
  return <main className="grid min-h-screen place-items-center bg-slate-100 p-4">
    <form onSubmit={login} className="w-full max-w-sm space-y-4 rounded-xl border bg-white p-6">
      <h1 className="text-xl font-bold">Đăng nhập Cafena Admin</h1>
      {checking ? <p role="status">Đang kiểm tra phiên đăng nhập…</p> : <>
        <label className="block">Email<input className="mt-1 w-full rounded border p-2" name="email" type="email" required autoComplete="username" /></label>
        <label className="block">Mật khẩu<input className="mt-1 w-full rounded border p-2" name="password" type="password" required autoComplete="current-password" /></label>
        <button disabled={busy} className="w-full rounded bg-emerald-700 p-2 font-semibold text-white disabled:opacity-50" data-admin-action="" aria-label={"Đăng nhập"} title={"Đăng nhập"}><ActionLogIn size={18} aria-hidden="true" /></button>
      </>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  </main>;
}

import { useEffect, useState } from "react";

const base = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");
const key = "cafena.admin.session";
let refreshing;

export const session = () => JSON.parse(sessionStorage.getItem(key) || "null");
export function saveSession(value) {
  if (value) sessionStorage.setItem(key, JSON.stringify(value));
  else sessionStorage.removeItem(key);
}

export function query(path, params) {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") search.set(name, value);
  }
  return search.size ? `${path}?${search}` : path;
}

export async function request(path, method = "GET", body, retry = true) {
  const auth = path !== "/auth/login" && path !== "/auth/refresh";
  const current = auth && session();
  const headers = {};
  if (current?.accessToken) headers.Authorization = `Bearer ${current.accessToken}`;
  if (body !== undefined && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(base + path, {
    method, headers,
    body: body instanceof FormData ? body : JSON.stringify(body),
  });
  if (response.status === 401 && current?.refreshToken && retry) {
    if (session()?.accessToken !== current.accessToken && session()) {
      return request(path, method, body, false);
    }
    refreshing ||= request("/auth/refresh", "POST", { refreshToken: current.refreshToken })
      .then((tokens) => {
        if (session()?.refreshToken === current.refreshToken) saveSession({ ...current, ...tokens });
      })
      .finally(() => { refreshing = undefined; });
    try {
      await refreshing;
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        saveSession(null);
        window.dispatchEvent(new Event("cafena-admin-expired"));
      }
      throw error;
    }
    return request(path, method, body, false);
  }
  const result = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok || (response.status !== 204 && result === null)) {
    const message = Array.isArray(result?.errors) ? result.errors : result?.message;
    throw Object.assign(new Error(Array.isArray(message) ? message.join(" · ") : message || `Phản hồi API không hợp lệ (HTTP ${response.status}).`), { status: response.status });
  }
  return Array.isArray(result?.data) && result.meta
    ? { items: result.data, meta: result.meta }
    : result?.data;
}

export async function all(path, params = {}) {
  const rows = [];
  for (let page = 1; ; page += 1) {
    const result = await request(query(path, { ...params, page, limit: 100 }));
    rows.push(...result.items);
    if (page >= result.meta.totalPages) return rows;
  }
}

export function useResource(load, dependency = "") {
  const [state, setState] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(load).then(
      (data) => { if (active) setState({ data, error: "", dependency, revision }); },
      (error) => { if (active) setState({ data: null, error: error.message, dependency, revision }); },
    );
    return () => { active = false; };
  // The dependency identifies the request, including all active filters.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependency, revision]);
  const current = state?.dependency === dependency;
  return {
    data: current ? state.data : null,
    error: current && state.revision === revision ? state.error : "",
    loading: !current || state.revision !== revision,
    reload: () => setRevision((value) => value + 1),
  };
}

export function useMutation(reload) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(action, onSuccess) {
    setError("");
    setBusy(true);
    try {
      const result = await action();
      onSuccess?.(result);
      reload?.();
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, run };
}

export async function recommend(input, limit = 6) {
  return request(query("/ai-recommendation/products", {
    preferredType: ["all", "Bất kỳ"].includes(input.type) ? "" : input.type,
    preferredRoast: ["all", "any"].includes(input.roast) ? "" : input.roast,
    preferredFlavors: Array.isArray(input.flavors) ? input.flavors.join(", ") : input.flavors,
    budgetMax: Number(input.budget) || undefined,
    limit,
  }));
}

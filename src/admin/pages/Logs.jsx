import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useFetch } from "../../lib/useFetch";
import { formatDateTime } from "../../lib/format";
import { EmptyState, ErrorNote, Loading, PageHeader } from "../components/ui";

const ACTIONS = {
  login: { label: "Logged in", icon: "fa-solid fa-right-to-bracket", color: "#1e7b45" },
  login_failed: { label: "Failed login", icon: "fa-solid fa-triangle-exclamation", color: "#b3261e" },
  logout: { label: "Logged out", icon: "fa-solid fa-right-from-bracket", color: "#7a6a5c" },
};

const ENTITY_ICON = {
  event: "fa-solid fa-calendar-days",
  album: "fa-solid fa-images",
  photo: "fa-solid fa-image",
  member: "fa-solid fa-user-tie",
  resource: "fa-solid fa-link",
  schedule: "fa-solid fa-clock",
  query: "fa-solid fa-envelope",
  user: "fa-solid fa-user-gear",
  password: "fa-solid fa-key",
};

// eslint-disable-next-line react-refresh/only-export-components
export const describeAction = (action = "") => {
  if (ACTIONS[action]) return ACTIONS[action];
  const [entity, verb] = action.split(".");
  const color = verb === "delete" ? "#b3261e" : verb === "create" || verb === "upload" ? "#1e7b45" : "#ad603a";
  return { label: action, icon: ENTITY_ICON[entity] ?? "fa-solid fa-pen", color };
};

const shortAgent = (ua = "") => {
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return [browser, os].filter(Boolean).join(" · ") || "Unknown device";
};

export default function Logs() {
  const [params, setParams] = useSearchParams();
  const type = params.get("type") ?? "";
  const user = params.get("user") ?? "";
  const page = Number(params.get("page")) || 1;
  const [search, setSearch] = useState(params.get("q") ?? "");
  const q = params.get("q") ?? "";

  const { data: users } = useFetch("/users", { auth: true, initial: [] });
  const { data, loading, error, reload } = useFetch(
    `/logs?${new URLSearchParams({ type, user, q, page: String(page), limit: "30" })}`,
    { auth: true }
  );

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: "", ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  // Search as you type (after a short pause).
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== q) update({ q: search });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <>
      <PageHeader title="Activity Logs" subtitle="Logins and changes made by dashboard users. Kept for one year." />

      <div className="adm-card mb-3">
        <div className="adm-card__body d-flex flex-wrap gap-2 align-items-center">
          <div className="adm-tabs mb-0">
            {[
              { value: "", label: "Everything" },
              { value: "login", label: "Logins" },
              { value: "activity", label: "Changes" },
            ].map((t) => (
              <button type="button" key={t.value} className={type === t.value ? "is-active" : ""} onClick={() => update({ type: t.value })}>
                {t.label}
              </button>
            ))}
          </div>
          <select className="form-select" style={{ maxWidth: 240 }} value={user} onChange={(e) => update({ user: e.target.value })} aria-label="Filter by user">
            <option value="">All users</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name || u.email}
              </option>
            ))}
          </select>
          <input className="form-control" style={{ maxWidth: 260 }} placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search logs" />
        </div>
      </div>

      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : !data?.items.length ? (
        <div className="adm-card">
          <EmptyState icon="fa-solid fa-clock-rotate-left" title="No log entries" text="Try a different filter." />
        </div>
      ) : (
        <div className="adm-card" style={{ overflowX: "auto" }}>
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: 170 }}>When</th>
                <th>User</th>
                <th>What happened</th>
                <th>Device / IP</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((log) => {
                const info = describeAction(log.action);
                return (
                  <tr key={log._id}>
                    <td className="small text-nowrap">{formatDateTime(log.createdAt)}</td>
                    <td>
                      <div className="fw-semibold">{log.userName || "—"}</div>
                      <div className="small text-muted">{log.userEmail}</div>
                    </td>
                    <td>
                      <i className={`${info.icon} me-2`} style={{ color: info.color }}></i>
                      {log.summary || info.label}
                    </td>
                    <td className="small text-muted text-nowrap">
                      {shortAgent(log.userAgent)}
                      <div>{log.ip}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
          <button type="button" className="btn btn-light btn-sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1), type, user, q })}>
            ← Newer
          </button>
          <span className="small text-muted">
            Page {data.page} of {data.pages} · {data.total} entries
          </span>
          <button type="button" className="btn btn-light btn-sm" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1), type, user, q })}>
            Older →
          </button>
        </div>
      )}
    </>
  );
}

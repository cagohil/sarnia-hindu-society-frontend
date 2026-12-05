import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { formatDateTime, timeAgo } from "../../lib/format";
import { Badge, EmptyState, ErrorNote, IconButton, Loading, PageHeader, useConfirm } from "../components/ui";

const TABS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

const STATUS_TONE = { new: "orange", read: "blue", replied: "green", archived: undefined };

export default function Queries() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, setData, loading, error, reload } = useFetch(`/queries?status=${status}&page=${page}`, { auth: true });
  const confirm = useConfirm();
  const counts = data?.counts ?? {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const setQueryStatus = async (query, next) => {
    try {
      const updated = await api.put(`/queries/${query._id}`, { status: next });
      setData((d) => ({
        ...d,
        items: d.items.map((q) => (q._id === query._id ? updated : q)),
        counts: { ...d.counts, [query.status]: (d.counts[query.status] ?? 1) - 1, [next]: (d.counts[next] ?? 0) + 1 },
      }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (query) => {
    if (!(await confirm({ title: "Delete query?", message: `The message from ${query.name} will be deleted permanently.` }))) return;
    try {
      await api.del(`/queries/${query._id}`);
      reload();
      toast.success("Query deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const reply = (query) => {
    if (query.status === "new" || query.status === "read") setQueryStatus(query, "replied");
  };

  return (
    <>
      <PageHeader title="Connect Queries" subtitle="Messages sent from the “Connect with us” form on the website." />

      <div className="adm-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            type="button"
            key={tab.value}
            role="tab"
            aria-selected={status === tab.value}
            className={status === tab.value ? "is-active" : ""}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
          >
            {tab.label}
            <span className="adm-badge">{tab.value ? counts[tab.value] ?? 0 : total}</span>
          </button>
        ))}
      </div>

      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : !data?.items.length ? (
        <div className="adm-card">
          <EmptyState icon="fa-regular fa-envelope" title="No messages here" text={status ? "Nothing with this status." : "When visitors use the Connect form, their messages appear here."} />
        </div>
      ) : (
        <div className="adm-card">
          {data.items.map((q) => (
            <div key={q._id} className={`adm-query${q.status === "new" ? " is-new" : ""}`}>
              <div className="d-flex flex-wrap align-items-start gap-2">
                <div className="flex-grow-1">
                  <div className="fw-semibold">
                    {q.name} <Badge tone={STATUS_TONE[q.status]}>{q.status}</Badge>
                  </div>
                  <div className="small text-muted">
                    <a href={`mailto:${q.email}`} style={{ color: "#ad603a" }}>{q.email}</a>
                    {q.phone && <> · {q.phone}</>} · <span title={formatDateTime(q.createdAt)}>{timeAgo(q.createdAt)}</span>
                  </div>
                </div>
                <div className="adm-row__actions">
                  <a
                    className="btn btn-sm btn-primary"
                    href={`mailto:${q.email}?subject=${encodeURIComponent("Re: your message to Sarnia Hindu Society")}`}
                    onClick={() => reply(q)}
                  >
                    <i className="fa-solid fa-reply me-1"></i>Reply
                  </a>
                  {q.status === "new" ? (
                    <IconButton icon="fa-regular fa-envelope-open" label="Mark as read" onClick={() => setQueryStatus(q, "read")} />
                  ) : (
                    <IconButton icon="fa-regular fa-envelope" label="Mark as new" onClick={() => setQueryStatus(q, "new")} />
                  )}
                  {q.status !== "archived" ? (
                    <IconButton icon="fa-solid fa-box-archive" label="Archive" onClick={() => setQueryStatus(q, "archived")} />
                  ) : (
                    <IconButton icon="fa-solid fa-box-open" label="Unarchive" onClick={() => setQueryStatus(q, "read")} />
                  )}
                  <IconButton icon="fa-solid fa-trash" label="Delete" danger onClick={() => remove(q)} />
                </div>
              </div>
              <p className="adm-query__msg">{q.message || <em className="text-muted">No message</em>}</p>
            </div>
          ))}
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
          <button type="button" className="btn btn-light btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Newer
          </button>
          <span className="small text-muted">Page {data.page} of {data.pages}</span>
          <button type="button" className="btn btn-light btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Older →
          </button>
        </div>
      )}
    </>
  );
}

import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { SortableList } from "../components/Sortable";
import { Badge, EmptyState, ErrorNote, IconButton, Loading, PageHeader, SaveButton, useConfirm } from "../components/ui";

const ICONS = [
  "fa-solid fa-book-open",
  "fa-solid fa-book",
  "fa-solid fa-om",
  "fa-solid fa-graduation-cap",
  "fa-solid fa-landmark",
  "fa-solid fa-music",
  "fa-solid fa-video",
  "fa-solid fa-globe",
  "fa-solid fa-hands-praying",
  "fa-solid fa-scroll",
  "fa-solid fa-children",
  "fa-solid fa-link",
];

const COLORS = ["#B30000", "#FFA500", "#4CAF50", "#9C27B0", "#2196F3", "#690000", "#00897B", "#E91E63"];

function ResourceForm({ show, resource, onClose, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const onEnter = () =>
    setForm({
      name: resource?.name ?? "",
      url: resource?.url ?? "https://",
      description: resource?.description ?? "",
      icon: resource?.icon ?? ICONS[0],
      color: resource?.color ?? COLORS[0],
      isActive: resource?.isActive !== false,
    });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) return toast.error("Please enter a name");
    if (!/^https?:\/\/\S+\.\S+/i.test(form.url ?? "")) return toast.error("Please enter a full link starting with https://");
    setSaving(true);
    try {
      const saved = resource ? await api.put(`/resources/${resource._id}`, form) : await api.post("/resources", form);
      toast.success(resource ? "Link saved" : "Link added");
      onSaved(saved, !resource);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} onEnter={onEnter} centered size="lg">
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>{resource ? "Edit resource link" : "Add resource link"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="rs-name">Name *</label>
              <input id="rs-name" className="form-control" value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="rs-url">Link *</label>
              <input id="rs-url" type="url" className="form-control" value={form.url ?? ""} onChange={(e) => setForm({ ...form, url: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="rs-desc">Description</label>
              <textarea id="rs-desc" rows={3} className="form-control" value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="col-md-7">
              <span className="form-label d-block">Icon</span>
              <div className="d-flex flex-wrap gap-2">
                {ICONS.map((icon) => (
                  <button
                    type="button"
                    key={icon}
                    className="adm-icon-btn"
                    style={form.icon === icon ? { borderColor: form.color, color: form.color, background: "#fff8ee", width: 40, height: 40 } : { width: 40, height: 40 }}
                    onClick={() => setForm({ ...form, icon })}
                    aria-pressed={form.icon === icon}
                    aria-label={icon.replace("fa-solid fa-", "")}
                  >
                    <i className={icon}></i>
                  </button>
                ))}
              </div>
            </div>
            <div className="col-md-5">
              <span className="form-label d-block">Colour</span>
              <div className="d-flex flex-wrap gap-2 align-items-center">
                {COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setForm({ ...form, color: c })}
                    aria-label={`Colour ${c}`}
                    aria-pressed={form.color === c}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      border: form.color === c ? "3px solid #2a211b" : "2px solid #fff",
                      boxShadow: "0 0 0 1px #e0d2bb",
                      background: c,
                    }}
                  />
                ))}
                <input type="color" value={form.color ?? "#B30000"} onChange={(e) => setForm({ ...form, color: e.target.value })} aria-label="Custom colour" style={{ width: 34, height: 30, border: 0, background: "none" }} />
              </div>
            </div>
            <div className="col-12">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" role="switch" id="rs-active" checked={form.isActive ?? true} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <label className="form-check-label" htmlFor="rs-active">Show on the Resource Links page</label>
              </div>
            </div>
            <div className="col-12">
              <div className="adm-section-title mb-2">Preview</div>
              <ResourcePreview resource={form} />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <SaveButton saving={saving}>{resource ? "Save" : "Add link"}</SaveButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

function ResourcePreview({ resource }) {
  const color = resource.color || "#B30000";
  return (
    <div style={{ border: `1px solid ${color}`, borderLeft: `5px solid ${color}`, borderRadius: 10, padding: 16, background: `${color}0d` }}>
      <div style={{ color, fontWeight: 700, fontSize: "1.1rem", fontFamily: "Georgia, serif" }}>
        <i className={`${resource.icon} me-2`}></i>
        {resource.name || "Resource name"}
      </div>
      <div className="small mt-1" style={{ color: "#444" }}>{resource.description || "Short description of the website."}</div>
    </div>
  );
}

export default function Resources() {
  const { data: items, setData, loading, error, reload } = useFetch("/resources/manage", { auth: true, initial: [] });
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();

  const reorder = async (next) => {
    const previous = items;
    setData(next);
    try {
      await api.put("/resources/reorder", { ids: next.map((r) => r._id) });
      toast.success("Order saved");
    } catch (err) {
      setData(previous);
      toast.error(err.message);
    }
  };

  const remove = async (resource) => {
    if (!(await confirm({ title: "Delete link?", message: <><strong>{resource.name}</strong> will be removed from the Resource Links page.</> }))) return;
    try {
      await api.del(`/resources/${resource._id}`);
      setData(items.filter((r) => r._id !== resource._id));
      toast.success("Link deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Resource Links"
        subtitle="Trusted websites and digital libraries listed on the Resource Links page."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing({})}>
            <i className="fa-solid fa-plus me-2"></i>Add link
          </button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !items.length ? (
        <Loading />
      ) : items.length === 0 ? (
        <div className="adm-card">
          <EmptyState icon="fa-solid fa-link" title="No links yet" action={<button type="button" className="btn btn-primary" onClick={() => setEditing({})}>Add link</button>} />
        </div>
      ) : (
        <>
          <div className="adm-hint">
            <i className="fa-solid fa-up-down-left-right"></i>
            Drag <i className="fa-solid fa-grip-vertical"></i> to change the order on the website.
          </div>
          <SortableList
            items={items}
            onReorder={reorder}
            renderItem={(r, handle) => (
              <div className="adm-row">
                {handle}
                <span className="adm-stat__icon" style={{ background: `${r.color}18`, color: r.color }}>
                  <i className={r.icon}></i>
                </span>
                <div className="adm-row__main">
                  <div className="adm-row__title">{r.name}</div>
                  <div className="adm-row__meta">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: "#ad603a" }}>{r.url}</a>
                  </div>
                </div>
                {r.isActive === false && <Badge tone="red" icon="fa-solid fa-eye-slash">Hidden</Badge>}
                <div className="adm-row__actions">
                  <IconButton icon="fa-solid fa-pen" label="Edit" onClick={() => setEditing(r)} />
                  <IconButton icon="fa-solid fa-trash" label="Delete" danger onClick={() => remove(r)} />
                </div>
              </div>
            )}
          />
        </>
      )}

      <ResourceForm
        show={editing !== null}
        resource={editing?._id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={(saved, isNew) => {
          setData(isNew ? [saved, ...items] : items.map((r) => (r._id === saved._id ? saved : r)));
          setEditing(null);
        }}
      />
    </>
  );
}

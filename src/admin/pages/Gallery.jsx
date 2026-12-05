import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { sizedUrl } from "../../lib/media";
import { formatShortDate, toDateInput } from "../../lib/format";
import { SortableList } from "../components/Sortable";
import { Badge, EmptyState, ErrorNote, Loading, PageHeader, SaveButton } from "../components/ui";

export function AlbumForm({ show, album, onClose, onSaved }) {
  const [form, setForm] = useState({ title: "", description: "", eventDate: "", isPublished: true });
  const [saving, setSaving] = useState(false);

  const onEnter = () =>
    setForm({
      title: album?.title ?? "",
      description: album?.description ?? "",
      eventDate: toDateInput(album?.eventDate),
      isPublished: album?.isPublished !== false,
    });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Please enter an album name");
    setSaving(true);
    try {
      const payload = { ...form, eventDate: form.eventDate || null };
      const saved = album ? await api.put(`/albums/${album._id}`, payload) : await api.post("/albums", payload);
      toast.success(album ? "Album saved" : "Album created");
      onSaved(saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} onEnter={onEnter} centered className="adm-modal">
      <form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title>{album ? "Album details" : "New album"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="w-100">
            <div className="mb-3">
              <label className="form-label" htmlFor="al-title">Album name *</label>
              <input id="al-title" className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Diwali 2026" autoFocus />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="al-date">Event date</label>
              <input id="al-date" type="date" className="form-control" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="al-desc">Description</label>
              <textarea id="al-desc" rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" role="switch" id="al-pub" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              <label className="form-check-label" htmlFor="al-pub">Show this album on the website</label>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <SaveButton saving={saving}>{album ? "Save" : "Create album"}</SaveButton>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

export default function Gallery() {
  const { data: albums, setData, loading, error, reload } = useFetch("/albums/manage", { auth: true, initial: [] });
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const reorder = async (next) => {
    const previous = albums;
    setData(next);
    try {
      await api.put("/albums/reorder", { ids: next.map((a) => a._id) });
      toast.success("Album order saved");
    } catch (err) {
      setData(previous);
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Photo Gallery"
        subtitle="Organise photos into albums, one per event. Albums appear on the Gallery page in this order."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
            <i className="fa-solid fa-folder-plus me-2"></i>New album
          </button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />

      {loading && !albums.length ? (
        <Loading />
      ) : albums.length === 0 ? (
        <div className="adm-card">
          <EmptyState
            icon="fa-regular fa-images"
            title="No albums yet"
            text="Create an album for an event (for example “Diwali 2026”), then upload its photos."
            action={
              <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
                <i className="fa-solid fa-folder-plus me-2"></i>Create first album
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="adm-hint">
            <i className="fa-solid fa-up-down-left-right"></i>
            Drag <i className="fa-solid fa-grip-vertical"></i> to reorder albums. Click an album to add or arrange photos.
          </div>
          <SortableList
            items={albums}
            onReorder={reorder}
            layout="grid"
            className="adm-tiles"
            renderItem={(album, handle) => (
              <div className="adm-card adm-tile adm-album-card">
                <Link to={`/manage/gallery/${album._id}`} className="d-block">
                  <div className="adm-album-card__img">
                    {album.coverUrl ? <img src={sizedUrl(album.coverUrl, 500)} alt="" /> : <i className="fa-regular fa-image"></i>}
                  </div>
                </Link>
                <div className="d-flex align-items-start gap-1 p-2">
                  {handle}
                  <Link to={`/manage/gallery/${album._id}`} className="flex-grow-1 min-w-0 py-1">
                    <div className="adm-row__title text-truncate">{album.title}</div>
                    <div className="small text-muted">
                      {album.photoCount} photo{album.photoCount === 1 ? "" : "s"}
                      {album.eventDate && ` · ${formatShortDate(album.eventDate)}`}
                    </div>
                    {album.isPublished === false && (
                      <Badge tone="red" icon="fa-solid fa-eye-slash">Hidden</Badge>
                    )}
                  </Link>
                </div>
              </div>
            )}
          />
        </>
      )}

      <AlbumForm
        show={showForm}
        onClose={() => setShowForm(false)}
        onSaved={(album) => {
          setShowForm(false);
          navigate(`/manage/gallery/${album._id}`);
        }}
      />
    </>
  );
}

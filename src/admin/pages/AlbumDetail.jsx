import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProgressBar from "react-bootstrap/ProgressBar";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { sizedUrl } from "../../lib/media";
import { resizeImage } from "../../lib/imageResize";
import { formatShortDate } from "../../lib/format";
import { SortableList } from "../components/Sortable";
import { Badge, EmptyState, ErrorNote, IconButton, Loading, PageHeader, useConfirm } from "../components/ui";
import { AlbumForm } from "./Gallery";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export default function AlbumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { data: album, setData, loading, error, reload } = useFetch(`/albums/manage/${id}`, { auth: true });
  const [uploads, setUploads] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const inputRef = useRef(null);

  const photos = album?.photos ?? [];
  const setPhotos = (next) => setData((a) => ({ ...a, photos: typeof next === "function" ? next(a.photos) : next }));
  const busy = uploads.some((u) => u.status === "uploading" || u.status === "waiting");

  const uploadFiles = async (fileList) => {
    const files = [...fileList].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return toast.error("Please choose image files (JPG, PNG, WebP or GIF)");

    const queue = files.map((file, i) => ({ key: `${Date.now()}-${i}`, name: file.name, file, status: "waiting", progress: 0 }));
    setUploads((u) => [...u.filter((x) => x.status !== "done"), ...queue]);
    const update = (key, patch) => setUploads((u) => u.map((x) => (x.key === key ? { ...x, ...patch } : x)));

    let done = 0;
    // Upload two at a time: quick, without overloading the server.
    const worker = async () => {
      while (queue.length) {
        const item = queue.shift();
        update(item.key, { status: "uploading", progress: 30 });
        try {
          const resized = await resizeImage(item.file);
          update(item.key, { progress: 60 });
          const form = new FormData();
          form.append("image", resized);
          const photo = await api.post(`/albums/${id}/photos`, form);
          setPhotos((list) => [...list, photo]);
          update(item.key, { status: "done", progress: 100 });
          done += 1;
        } catch (err) {
          update(item.key, { status: "error", error: err.message, progress: 100 });
        }
      }
    };
    await Promise.all([worker(), worker()]);

    if (done) {
      api.post(`/albums/${id}/photos/done`, { count: done }).catch(() => {});
      toast.success(`${done} photo${done === 1 ? "" : "s"} uploaded`);
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const reorder = async (next) => {
    const previous = photos;
    setPhotos(next);
    try {
      await api.put(`/albums/${id}/photos/reorder`, { ids: next.map((p) => p._id) });
    } catch (err) {
      setPhotos(previous);
      toast.error(err.message);
    }
  };

  const saveCaption = async (photo, caption) => {
    if ((photo.caption ?? "") === caption) return;
    try {
      await api.put(`/albums/${id}/photos/${photo._id}`, { caption });
      setPhotos((list) => list.map((p) => (p._id === photo._id ? { ...p, caption } : p)));
      toast.success("Caption saved", { autoClose: 1200 });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const setCover = async (photo) => {
    try {
      await api.put(`/albums/${id}`, { cover: photo._id });
      setData((a) => ({ ...a, cover: photo._id }));
      toast.success("Cover photo updated");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removePhoto = async (photo) => {
    if (!(await confirm({ title: "Delete photo?", message: "This photo will be removed from the album permanently." }))) return;
    try {
      await api.del(`/albums/${id}/photos/${photo._id}`);
      setPhotos((list) => list.filter((p) => p._id !== photo._id));
      toast.success("Photo deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeAlbum = async () => {
    const ok = await confirm({
      title: "Delete album?",
      message: (
        <>
          <strong>{album.title}</strong> and all {photos.length} photos in it will be deleted permanently.
        </>
      ),
      confirmLabel: "Delete album",
    });
    if (!ok) return;
    try {
      await api.del(`/albums/${id}`);
      toast.success("Album deleted");
      navigate("/manage/gallery");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading && !album) return <Loading />;
  if (error) return <ErrorNote error={error} onRetry={reload} />;

  const coverId = album.cover ?? photos[0]?._id;

  return (
    <>
      <PageHeader
        back={{ to: "/manage/gallery", label: "All albums" }}
        title={album.title}
        subtitle={[
          `${photos.length} photo${photos.length === 1 ? "" : "s"}`,
          album.eventDate && formatShortDate(album.eventDate),
          album.isPublished === false ? "hidden from website" : "visible on website",
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <>
            {album.isPublished !== false && photos.length > 0 && (
              <a className="btn btn-light" href={`/gallery/${album.slug}`} target="_blank" rel="noopener noreferrer">
                <i className="fa-solid fa-arrow-up-right-from-square me-2"></i>View on site
              </a>
            )}
            <button type="button" className="btn btn-light" onClick={() => setShowForm(true)}>
              <i className="fa-solid fa-pen me-2"></i>Album details
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={removeAlbum}>
              <i className="fa-solid fa-trash"></i>
            </button>
          </>
        }
      />

      <div className="adm-card mb-4">
        <div className="adm-card__body">
          <label
            className={`adm-dropzone${dragOver ? " is-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              uploadFiles(e.dataTransfer.files);
            }}
          >
            <i className="fa-solid fa-cloud-arrow-up"></i>
            <strong>Drop photos here, or click to choose</strong>
            <span className="small">You can select many photos at once. Large photos are resized automatically.</span>
            <input ref={inputRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => uploadFiles(e.target.files)} disabled={busy} />
          </label>

          {uploads.length > 0 && (
            <div className="adm-upload-list">
              {uploads.map((u) => (
                <div key={u.key} className="adm-upload-item">
                  <i
                    className={
                      u.status === "done"
                        ? "fa-solid fa-circle-check text-success"
                        : u.status === "error"
                          ? "fa-solid fa-circle-xmark text-danger"
                          : "fa-solid fa-spinner fa-spin text-muted"
                    }
                  ></i>
                  <span className="text-truncate" style={{ maxWidth: 220 }}>{u.name}</span>
                  {u.status === "error" ? <span className="text-danger small">{u.error}</span> : <ProgressBar now={u.progress} />}
                </div>
              ))}
              {!busy && (
                <button type="button" className="btn btn-sm btn-link align-self-start p-0" style={{ color: "#ad603a" }} onClick={() => setUploads([])}>
                  Clear list
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="adm-card">
          <EmptyState icon="fa-regular fa-image" title="No photos in this album yet" text="Upload photos above. Albums without photos are not shown on the website." />
        </div>
      ) : (
        <>
          <div className="adm-hint">
            <i className="fa-solid fa-up-down-left-right"></i>
            Drag <i className="fa-solid fa-grip-vertical"></i> to arrange photos. Click below a photo to add a caption.
          </div>
          <SortableList
            items={photos}
            onReorder={reorder}
            layout="grid"
            renderItem={(photo, handle) => (
              <div className="adm-tile">
                <div className="adm-tile__img">
                  <img src={sizedUrl(photo.url, 400)} alt={photo.caption || ""} loading="lazy" />
                  <div className="adm-tile__overlay">
                    {handle}
                    <div className="d-flex gap-1">
                      {coverId !== photo._id && <IconButton icon="fa-regular fa-star" label="Use as album cover" onClick={() => setCover(photo)} />}
                      <IconButton icon="fa-solid fa-trash" label="Delete photo" danger onClick={() => removePhoto(photo)} />
                    </div>
                  </div>
                  {coverId === photo._id && (
                    <span className="adm-tile__cover">
                      <Badge tone="maroon" icon="fa-solid fa-star">Cover</Badge>
                    </span>
                  )}
                </div>
                <div className="adm-tile__body">
                  <input
                    defaultValue={photo.caption}
                    placeholder="Add a caption…"
                    aria-label="Photo caption"
                    onBlur={(e) => saveCaption(photo, e.target.value.trim())}
                    onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                  />
                </div>
              </div>
            )}
          />
        </>
      )}

      <AlbumForm
        show={showForm}
        album={album}
        onClose={() => setShowForm(false)}
        onSaved={(saved) => {
          setShowForm(false);
          setData((a) => ({ ...a, ...saved, photos: a.photos }));
        }}
      />

      <div className="mt-4">
        <Link to="/manage/gallery" className="adm-back">
          <i className="fa-solid fa-arrow-left"></i> Back to all albums
        </Link>
      </div>
    </>
  );
}

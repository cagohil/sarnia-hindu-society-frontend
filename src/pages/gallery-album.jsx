import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import { useFetch } from "../lib/useFetch";
import { sizedUrl } from "../lib/media";
import { formatDate } from "../lib/format";
import Loader from "../components/Loader";

const GalleryAlbum = () => {
  const { slug } = useParams();
  const { data: album, loading, error } = useFetch(`/albums/${slug}`);
  const [index, setIndex] = useState(null);
  const photos = album?.photos ?? [];

  const go = useCallback((step) => setIndex((i) => (i === null ? i : (i + step + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (index === null) return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  if (loading) return <Loader />;

  if (error || !album) {
    return (
      <div className="container py-5 text-center">
        <p>This album could not be found.</p>
        <Link to="/gallery" className="join-now-btn" style={{ textDecoration: "none" }}>
          Back to gallery
        </Link>
      </div>
    );
  }

  const current = index !== null ? photos[index] : null;

  return (
    <div className="container pt-3 pb-4" style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div className="inpagecontent mb-4">
        <Link to="/gallery" className="album-back">
          <i className="fa-solid fa-arrow-left me-2"></i>All albums
        </Link>
        <h1 className="headclass mb-1">{album.title}</h1>
        <div className="text-muted small">
          {album.eventDate && <>{formatDate(album.eventDate)} · </>}
          {photos.length} photos
        </div>
        {album.description && <p className="mt-2 mb-0">{album.description}</p>}
      </div>

      <div className="photo-grid">
        {photos.map((photo, i) => (
          <button type="button" key={photo._id} className="photo-grid__item" onClick={() => setIndex(i)} aria-label={photo.caption || `Open photo ${i + 1}`}>
            <img src={sizedUrl(photo.url, 500)} alt={photo.caption || ""} loading="lazy" />
            {photo.caption && <span className="photo-grid__caption">{photo.caption}</span>}
          </button>
        ))}
      </div>

      <Modal show={current !== null} onHide={() => setIndex(null)} centered size="xl" contentClassName="lightbox">
        {current && (
          <>
            <button type="button" className="lightbox__close" onClick={() => setIndex(null)} aria-label="Close">
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className="lightbox__stage">
              {photos.length > 1 && (
                <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous photo">
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
              )}
              <img src={sizedUrl(current.url, 1600)} alt={current.caption || ""} />
              {photos.length > 1 && (
                <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next photo">
                  <i className="fa-solid fa-chevron-right"></i>
                </button>
              )}
            </div>
            <div className="lightbox__bar">
              <span>{current.caption}</span>
              <span>
                {index + 1} / {photos.length}
              </span>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default GalleryAlbum;

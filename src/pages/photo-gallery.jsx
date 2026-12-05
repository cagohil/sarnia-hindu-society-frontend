import { Link } from "react-router-dom";
import { useFetch } from "../lib/useFetch";
import { sizedUrl } from "../lib/media";
import { formatShortDate } from "../lib/format";
import Loader from "../components/Loader";
import deepa from "../assets/images/deepa.png";

const PhotoGallery = () => {
  const { data: albums, loading, error } = useFetch("/albums", { initial: [] });

  return (
    <div className="container pt-3 pb-4" style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div className="inpagecontent mb-4">
        <div className="page-title-row">
          <img src={deepa} alt="" />
          <h1 className="headclass mb-0 mt-1 text-center">Photo Gallery</h1>
          <img src={deepa} alt="" />
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : error || albums.length === 0 ? (
        <p className="text-center">Photos from our events will appear here soon.</p>
      ) : (
        <div className="album-grid">
          {albums.map((album) => (
            <Link key={album._id} to={`/gallery/${album.slug}`} className="album-card">
              <div className="album-card__img">
                {album.coverUrl && <img src={sizedUrl(album.coverUrl, 600)} alt="" loading="lazy" />}
                <span className="album-card__count">
                  <i className="fa-regular fa-images me-1"></i>
                  {album.photoCount}
                </span>
              </div>
              <div className="album-card__body">
                <h2>{album.title}</h2>
                {album.eventDate && <span>{formatShortDate(album.eventDate)}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;

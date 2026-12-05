import { useFetch } from "../lib/useFetch";
import Loader from "../components/Loader";
import deepa from "../assets/images/deepa.png";

const domainOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const ResourceLinks = () => {
  const { data: resources, loading, error } = useFetch("/resources", { initial: [] });

  return (
    <div className="container pt-3 pb-4" style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div className="inpagecontent mb-4">
        <div className="page-title-row">
          <img src={deepa} alt="" />
          <h1 className="headclass mb-0 mt-1 text-center">Resource Links</h1>
          <img src={deepa} alt="" />
        </div>
        <p className="res-intro">
          Trusted digital libraries and scriptures to deepen your Sanatan Hindu knowledge. Read, study and download
          scriptures, epics and educational material from these websites.
        </p>
      </div>

      {loading ? (
        <Loader />
      ) : error || resources.length === 0 ? (
        <p className="text-center">Resource links will be listed here soon.</p>
      ) : (
        <div className="res-grid">
          {resources.map((res) => (
            <a
              key={res._id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="res-card"
              style={{ "--res-color": res.color || "#B30000" }}
            >
              <div className="res-card__top">
                <span className="res-card__icon" aria-hidden="true">
                  <i className={res.icon || "fa-solid fa-book"}></i>
                </span>
                <div className="res-card__heading">
                  <h2 className="res-card__name">{res.name}</h2>
                  <span className="res-card__domain">
                    <i className="fa-solid fa-globe me-1" aria-hidden="true"></i>
                    {domainOf(res.url)}
                  </span>
                </div>
              </div>
              {res.description && <p className="res-card__desc">{res.description}</p>}
              <span className="res-card__cta">
                Visit website <i className="fa-solid fa-arrow-up-right-from-square ms-2" aria-hidden="true"></i>
              </span>
            </a>
          ))}
        </div>
      )}

      <p className="res-note">
        <i className="fa-solid fa-circle-info me-2" aria-hidden="true"></i>
        These links open external websites in a new tab. Sarnia Hindu Society is not responsible for their content or
        availability.
      </p>
    </div>
  );
};

export default ResourceLinks;

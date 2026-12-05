import { useFetch } from "../lib/useFetch";
import { mediaUrl } from "../lib/media";
import Loader from "../components/Loader";
import deepa from "../assets/images/deepa.png";

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

const BoardOfDirectors = () => {
  const { data: members, loading } = useFetch("/members", { initial: [] });

  return (
    <div style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div className="container pt-3 pb-3">
        <div className="inpagecontent" data-aos="zoom-in" data-aos-easing="linear" data-aos-duration="1000">
          <h1 className="headclass">Board of Directors and other Functions</h1>
          <p>
            Various bylaws and articles are expressly embodied in a written &amp; registered Constitution that governs
            the official functioning of SHS. Any amendments as deemed appropriate are proposed, considered, debated and
            finalized by the Board, then endorsed by the general membership with any changes, approved by the statutory
            authorities, and finally become an integral part of the SHS Constitution. In February of each calendar year,
            the SHS members elect the Board of Directors for running its affairs. Anyone aspiring to serve on the Board
            can do so by having his or her name proposed before the election.
          </p>
          <p>
            The Board currently consists of nine elected directors and the official Priest being the 10th Ex-Officio
            Director. Any vacancies occurring due to resignations are duly filled in by the Board until the AGM, then new
            Board Members are elected at the AGM. Any member can serve as a Director on the Board for a period of maximum
            six consecutive years, after being duly re-elected. Out of the 9 Directors, the Board elects the President,
            Vice President, Secretary and Treasurer, with their respective functions specified in the SHS Constitution.
            Other standby and contingency priests are designated to conduct the regular as well as special Puja. Havan
            &amp; Sandhya are conducted by other designated Coordinators.
          </p>
        </div>

        <div className="inpagecontent mt-4 mb-3">
          <div className="page-title-row">
            <img src={deepa} alt="" />
            <h2 className="headclass mb-0 mt-1 text-center">List of Board Members</h2>
            <img src={deepa} alt="" />
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : members.length === 0 ? (
          <p className="text-center">Board members will be listed here soon.</p>
        ) : (
          <div className="board-grid">
            {members.map((m) => (
              <article key={m._id} className="board-card">
                {m.photo ? (
                  <img className="board-card__photo" src={mediaUrl(m.photo)} alt={m.name} loading="lazy" />
                ) : (
                  <span className="board-card__initials" aria-hidden="true">
                    {initials(m.name)}
                  </span>
                )}
                <div>
                  <h3 className="board-card__name">{m.name}</h3>
                  {m.designation && <p className="board-card__role">{m.designation}</p>}
                  {m.about && <p className="board-card__about">{m.about}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardOfDirectors;

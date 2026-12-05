import { useFetch } from "../lib/useFetch";
import Loader from "../components/Loader";
import deepa from "../assets/images/deepa.png";

const Schedule = () => {
  const { data, loading } = useFetch("/schedules");
  const items = data?.items ?? [];
  const notes = data?.notes ?? [];

  return (
    <div style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div className="container pt-3 pb-4">
        <div className="inpagecontent mb-3">
          <div className="page-title-row">
            <img src={deepa} alt="" />
            <h1 className="headclass mb-0 mt-1 text-center">Monthly Mandir Schedule</h1>
            <img src={deepa} alt="" />
          </div>
        </div>

        <div className="inpagecontent p-4">
          <div className="mb-1" style={{ color: "#690000" }}>
            <strong>Monthly Sunday Mandir Schedule:</strong>
          </div>
          {data?.intro && <p>{data.intro}</p>}

          {loading ? (
            <Loader />
          ) : (
            <div className="row g-4 align-items-center">
              <div className="col-md-6 col-lg-5">
                <table className="schedule-table">
                  <tbody>
                    {items.map((item) => (
                      <tr key={item._id}>
                        <td>{item.title}</td>
                        <td>{item.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {notes.length > 0 && (
                <div className="col-md-6 col-lg-7">
                  <h5 style={{ color: "#690000" }}>
                    <strong>Notes:</strong>
                  </h5>
                  <ul style={{ listStyle: "disc", paddingLeft: "1.2rem" }}>
                    {notes.map((note, i) => (
                      <li key={i} className="pb-2" style={{ listStyle: "disc" }}>
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Schedule;

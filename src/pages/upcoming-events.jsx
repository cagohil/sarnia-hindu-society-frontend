import Events from "../components/Events";
import deepa from "../assets/images/deepa.png";

const UpcomingEvents = () => (
  <div className="container pt-3 pb-4">
    <div className="inpagecontent mb-3">
      <div className="page-title-row">
        <img src={deepa} alt="" />
        <h1 className="headclass mb-0 mt-1 text-center">Upcoming Events</h1>
        <img src={deepa} alt="" />
      </div>
    </div>
    <Events />
  </div>
);

export default UpcomingEvents;

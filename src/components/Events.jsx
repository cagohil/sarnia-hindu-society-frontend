import { useFetch } from "../lib/useFetch";
import EventCard from "./EventCard";
import Loader from "./Loader";

/**
 * Public list of upcoming events (managed from the dashboard).
 * With `hideWhenEmpty`, nothing is rendered when there are no events.
 */
const Events = ({ hideWhenEmpty = false }) => {
  const { data: events, loading, error } = useFetch("/events", { initial: [] });

  if (hideWhenEmpty && !loading && (error || events.length === 0)) return null;

  return (
    <section className="events-section" aria-label="Upcoming events" style={{ maxWidth: "1400px", margin: "auto" }}>
      {loading && <Loader />}
      {!loading && events.length === 0 && (
        <p className="text-center py-4">No upcoming events right now. Please check back soon!</p>
      )}
      {!loading && events.length > 0 && (
        <div className="event-grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Events;

import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { mediaUrl } from "../../lib/media";
import { eventDateLine } from "../../lib/format";
import { EVENT_DESIGNS } from "../../components/EventCard";
import { SortableList } from "../components/Sortable";
import { Badge, EmptyState, ErrorNote, IconButton, Loading, PageHeader, useConfirm } from "../components/ui";

const DAY = 864e5;

export const eventStatus = (event) => {
  if (event.isPublished === false) return { label: "Hidden", tone: "red", icon: "fa-solid fa-eye-slash" };
  const end = event.endDate || event.startDate;
  if (end && new Date(end).getTime() + DAY < Date.now()) {
    return event.hideAfterEnd === false
      ? { label: "Past · still shown", tone: "orange", icon: "fa-solid fa-clock" }
      : { label: "Past · auto-hidden", tone: undefined, icon: "fa-solid fa-clock-rotate-left" };
  }
  return { label: "Live on website", tone: "green", icon: "fa-solid fa-circle-check" };
};

export default function Events() {
  const { data: events, setData, loading, error, reload } = useFetch("/events/manage", { auth: true, initial: [] });
  const confirm = useConfirm();

  const reorder = async (next) => {
    const previous = events;
    setData(next);
    try {
      await api.put("/events/reorder", { ids: next.map((e) => e._id) });
      toast.success("Order saved");
    } catch (err) {
      setData(previous);
      toast.error(err.message);
    }
  };

  const togglePublished = async (event) => {
    try {
      const updated = await api.put(`/events/${event._id}`, { isPublished: event.isPublished === false });
      setData(events.map((e) => (e._id === event._id ? updated : e)));
      toast.success(updated.isPublished ? "Event is now visible on the website" : "Event hidden from the website");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (event) => {
    const ok = await confirm({
      title: "Delete event?",
      message: (
        <>
          <strong>{event.title}</strong> will be removed from the website. This cannot be undone.
        </>
      ),
    });
    if (!ok) return;
    try {
      await api.del(`/events/${event._id}`);
      setData(events.filter((e) => e._id !== event._id));
      toast.success("Event deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const designLabel = (value) => EVENT_DESIGNS.find((d) => d.value === value)?.label ?? "Classic";

  return (
    <>
      <PageHeader
        title="Events"
        subtitle="Event cards shown on the home page, right after About Us."
        actions={
          <Link to="/manage/events/new" className="btn btn-primary">
            <i className="fa-solid fa-plus me-2"></i>Add event
          </Link>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !events.length ? (
        <Loading />
      ) : events.length === 0 ? (
        <div className="adm-card">
          <EmptyState
            icon="fa-regular fa-calendar"
            title="No events yet"
            text="Create your first event card. You can pick a festival image and a card design."
            action={
              <Link to="/manage/events/new" className="btn btn-primary">
                <i className="fa-solid fa-plus me-2"></i>Add event
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="adm-hint">
            <i className="fa-solid fa-up-down-left-right"></i>
            Drag the <i className="fa-solid fa-grip-vertical"></i> handle to change the order on the website.
          </div>
          <SortableList
            items={events}
            onReorder={reorder}
            renderItem={(event, handle) => {
              const status = eventStatus(event);
              return (
                <div className="adm-row">
                  {handle}
                  <img className="adm-thumb" src={mediaUrl(event.eventimage)} alt="" style={{ objectFit: "contain", background: "#fbf3e4" }} />
                  <div className="adm-row__main">
                    <div className="adm-row__title">{event.title}</div>
                    <div className="adm-row__meta">{eventDateLine(event) || "No date set"}</div>
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      <Badge tone={status.tone} icon={status.icon}>
                        {status.label}
                      </Badge>
                      <Badge icon="fa-solid fa-palette">{designLabel(event.design)}</Badge>
                      {event.link && <Badge tone="blue" icon="fa-solid fa-ticket">Ticket link</Badge>}
                    </div>
                  </div>
                  <div className="adm-row__actions">
                    <IconButton
                      icon={event.isPublished === false ? "fa-solid fa-eye" : "fa-solid fa-eye-slash"}
                      label={event.isPublished === false ? "Show on website" : "Hide from website"}
                      onClick={() => togglePublished(event)}
                    />
                    <Link to={`/manage/events/${event._id}`} className="adm-icon-btn" title="Edit" aria-label="Edit">
                      <i className="fa-solid fa-pen"></i>
                    </Link>
                    <IconButton icon="fa-solid fa-trash" label="Delete" danger onClick={() => remove(event)} />
                  </div>
                </div>
              );
            }}
          />
        </>
      )}
    </>
  );
}

//EventItem.js
import React from "react";
import DeepaImage from "../../assets/images/deepa.png";
import DandiyaImage from "../../assets/images/dandiya.webp";
import LogoImage from "../../assets/images/logo.png";

export const EVENT_ICONS = {
  deepa: { label: "Diya (Diwali / general)", src: DeepaImage },
  dandiya: { label: "Dandiya (Navratri)", src: DandiyaImage },
  logo: { label: "SHS Logo", src: LogoImage },
};

const resolveIcon = (value) => {
  if (!value) return EVENT_ICONS.deepa.src;
  if (EVENT_ICONS[value]) return EVENT_ICONS[value].src;
  if (/^https?:\/\//i.test(value)) return value;
  return EVENT_ICONS.deepa.src;
};

const EventItem = ({ event, handleEdit, handleDelete }) => {
  const isAdmin = !!localStorage.getItem("adminToken");
  const title = event.title || "Event";
  const dateLine = [event.date, event.time].filter(Boolean).join(" · ");

  return (
    <div className="ticket-card-col">
      <div className="ticket-card" role="region" aria-label={`${title} ticket card`}>
        <div className="ticket-card__crest" aria-hidden="true">
          <img src={resolveIcon(event.eventimage)} alt="" className="ticket-card__crest-img" />
        </div>

        <div className="ticket-card__body">
          <h3 className="ticket-card__title">{title}</h3>
          {event.subtitle && <h6 className="ticket-card__subtitle">{event.subtitle}</h6>}
          {dateLine && <div className="ticket-card__dates">{dateLine}</div>}
          {event.address && (
            <div className="ticket-card__address">
              <i className="fa-solid fa-location-dot pr-2"></i>
              {event.address}
            </div>
          )}
          {event.description && <p className="ticket-card__desc">{event.description}</p>}

          {event.link && (
            <div className="ticket-card__actions">
              <a
                className="ticket-card__btn"
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${event.buttonText || "Buy Tickets"} for ${title}`}
              >
                {event.buttonText || "Buy Tickets"} <span className="ticket-card__chev">→</span>
              </a>
            </div>
          )}

          {isAdmin && (
            <div className="ticket-card__admin">
              <button className="btn btn-sm btn-warning" onClick={() => handleEdit(event)}>
                <i className="fa-solid fa-pen-to-square"></i> Edit
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => {
                  if (window.confirm(`Delete "${title}"?`)) handleDelete(event._id);
                }}
              >
                <i className="fa-solid fa-trash-can"></i> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventItem;

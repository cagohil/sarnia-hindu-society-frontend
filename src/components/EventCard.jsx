import { isPresetImage, mediaUrl } from "../lib/media";
import { eventDateLine } from "../lib/format";
import "../styles/event-card.css";

export const EVENT_DESIGNS = [
  { value: "classic", label: "Classic", hint: "Ticket card with round crest image" },
  { value: "banner", label: "Banner", hint: "Large image on top" },
  { value: "festive", label: "Festive", hint: "Coloured card with decorative border" },
  { value: "minimal", label: "Side by side", hint: "Image left, details right" },
];

export const EVENT_THEMES = [
  { value: "maroon", label: "Maroon & Gold", swatch: ["#690000", "#edd698"] },
  { value: "saffron", label: "Saffron", swatch: ["#d35400", "#ffd27f"] },
  { value: "royal", label: "Royal Blue", swatch: ["#1f3a93", "#f4d35e"] },
  { value: "emerald", label: "Emerald", swatch: ["#0f6e4f", "#f2e3b3"] },
  { value: "holi", label: "Holi Colours", swatch: ["#e91e63", "#ffb300"] },
];

/**
 * One event shown in the chosen design. Used on the public site and as the live preview
 * in the dashboard editor.
 */
export default function EventCard({ event, preview = false }) {
  const design = event.design || "classic";
  const theme = event.theme || "maroon";
  const title = event.title || "Event title";
  const dateLine = eventDateLine(event);
  const image = mediaUrl(event.eventimage);
  const buttonText = event.buttonText || "Buy Tickets";
  // Built-in festival artwork is shown whole; uploaded photos fill the frame.
  const artClass = !event.eventimage || isPresetImage(event.eventimage) ? " ev-card--art" : "";

  const button = event.link ? (
    <a
      className="ev-card__btn"
      href={preview ? undefined : event.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${buttonText} for ${title}`}
      onClick={preview ? (e) => e.preventDefault() : undefined}
    >
      {buttonText} <span aria-hidden="true">→</span>
    </a>
  ) : null;

  const details = (
    <>
      <h3 className="ev-card__title">{title}</h3>
      {event.subtitle && <p className="ev-card__subtitle">{event.subtitle}</p>}
      {dateLine && (
        <div className="ev-card__date">
          <i className="fa-regular fa-calendar me-2" aria-hidden="true"></i>
          {dateLine}
        </div>
      )}
      {event.address && (
        <div className="ev-card__address">
          <i className="fa-solid fa-location-dot me-2" aria-hidden="true"></i>
          {event.address}
        </div>
      )}
      {event.description && <p className="ev-card__desc">{event.description}</p>}
      {button && <div className="ev-card__actions">{button}</div>}
    </>
  );

  return (
    <article className={`ev-card ev-card--${design} ev-theme--${theme}${artClass}`} aria-label={title}>
      {design === "classic" && (
        <>
          <div className="ev-card__crest" aria-hidden="true">
            <img src={image} alt="" />
          </div>
          <div className="ev-card__body">{details}</div>
        </>
      )}

      {design === "banner" && (
        <>
          <div className="ev-card__banner">
            <img src={image} alt="" />
          </div>
          <div className="ev-card__body">{details}</div>
        </>
      )}

      {design === "festive" && (
        <div className="ev-card__frame">
          <img className="ev-card__festive-img" src={image} alt="" aria-hidden="true" />
          <div className="ev-card__body">{details}</div>
        </div>
      )}

      {design === "minimal" && (
        <>
          <div className="ev-card__side">
            <img src={image} alt="" />
          </div>
          <div className="ev-card__body">{details}</div>
        </>
      )}
    </article>
  );
}

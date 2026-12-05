import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../../lib/api";
import { toDateInput } from "../../lib/format";
import { EVENT_PRESETS, presetKey } from "../../lib/media";
import EventCard, { EVENT_DESIGNS, EVENT_THEMES } from "../../components/EventCard";
import ImagePicker from "../components/ImagePicker";
import { ErrorNote, Loading, PageHeader, SaveButton } from "../components/ui";

const EMPTY = {
  title: "",
  subtitle: "",
  description: "",
  startDate: "",
  endDate: "",
  date: "",
  time: "",
  address: "217 College Ave N, Sarnia, ON",
  link: "",
  buttonText: "Buy Tickets",
  eventimage: "diwali",
  design: "classic",
  theme: "maroon",
  isPublished: true,
  hideAfterEnd: true,
};


// Suggested card colours for each festival image.
const themeFor = (image) => EVENT_PRESETS[image]?.theme;

const BUTTON_SUGGESTIONS = ["Buy Tickets", "Register Now", "RSVP", "Learn More", "Donate"];

function DesignThumb({ design }) {
  const bars = {
    classic: [
      { left: "8%", top: "-10%", width: 18, height: 18, borderRadius: "50%", background: "#c9a46b" },
      { left: "8%", top: "48%", width: "60%", height: 6 },
      { left: "8%", top: "68%", width: "40%", height: 6 },
    ],
    banner: [
      { left: 0, top: 0, width: "100%", height: "48%", background: "#c9a46b", borderRadius: 0 },
      { left: "8%", top: "62%", width: "60%", height: 6 },
      { left: "8%", top: "80%", width: "40%", height: 5 },
    ],
    festive: [
      { left: "4%", top: "8%", width: "92%", height: "84%", background: "transparent", border: "1.5px dashed #9b6b2f" },
      { left: "42%", top: "18%", width: 14, height: 14, borderRadius: "50%", background: "#c9a46b" },
      { left: "25%", top: "60%", width: "50%", height: 6 },
    ],
    minimal: [
      { left: 0, top: 0, width: "36%", height: "100%", background: "#c9a46b", borderRadius: 0 },
      { left: "44%", top: "28%", width: "46%", height: 6 },
      { left: "44%", top: "52%", width: "30%", height: 5 },
    ],
  }[design];
  return (
    <div className="adm-design-mini" aria-hidden="true">
      {bars.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  );
}

export default function EventEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isNew) return;
    api
      .get("/events/manage")
      .then((events) => {
        const event = events.find((e) => e._id === id);
        if (!event) throw new Error("This event no longer exists.");
        setForm({
          ...EMPTY,
          ...Object.fromEntries(Object.entries(event).filter(([, v]) => v !== null && v !== undefined)),
          startDate: toDateInput(event.startDate),
          endDate: toDateInput(event.endDate),
          eventimage: presetKey(event.eventimage) || "diwali",
        });
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (field) => (e) => {
    const value = e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((err) => ({ ...err, [field]: undefined }));
  };

  const pickImage = (value) => {
    setForm((f) => ({
      ...f,
      eventimage: value,
      // Changing to a festival image suggests its colours, until the user picks a theme themselves.
      theme: themeFor(value) && f.theme === themeFor(f.eventimage) ? themeFor(value) : f.theme,
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Please enter a title.";
    if (form.link && !/^https?:\/\/\S+$/i.test(form.link.trim())) next.link = "Link must start with http:// or https://";
    if (form.endDate && form.startDate && form.endDate < form.startDate) next.endDate = "End date is before the start date.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      ...form,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      date: form.startDate ? "" : form.date,
    };
    for (const key of ["_id", "__v", "createdAt", "updatedAt", "order"]) delete payload[key];
    try {
      if (isNew) await api.post("/events", payload);
      else await api.put(`/events/${id}`, payload);
      toast.success(isNew ? "Event created" : "Event saved");
      navigate("/manage/events");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PageHeader
        back={{ to: "/manage/events", label: "All events" }}
        title={isNew ? "New event" : "Edit event"}
        subtitle="Changes appear on the website as soon as you save."
        actions={
          <>
            <button type="button" className="btn btn-light" onClick={() => navigate("/manage/events")}>
              Cancel
            </button>
            <SaveButton saving={saving}>{isNew ? "Create event" : "Save changes"}</SaveButton>
          </>
        }
      />
      <ErrorNote error={error} />

      <div className="adm-editor">
        <div className="d-grid gap-4">
          <div className="adm-card">
            <div className="adm-card__body">
              <div className="adm-section-title">Details</div>
              <div className="mb-3">
                <label className="form-label" htmlFor="ev-title">Title *</label>
                <input id="ev-title" className={`form-control${errors.title ? " is-invalid" : ""}`} value={form.title} onChange={set("title")} placeholder="SHS Diwali 2026" />
                <div className="invalid-feedback">{errors.title}</div>
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="ev-subtitle">Subtitle</label>
                <input id="ev-subtitle" className="form-control" value={form.subtitle} onChange={set("subtitle")} placeholder="Celebrate Diwali with SHS family and friends" />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="ev-start">Date</label>
                  <input id="ev-start" type="date" className="form-control" value={form.startDate} onChange={set("startDate")} />
                </div>
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="ev-end">End date <span className="text-muted fw-normal">(optional)</span></label>
                  <input id="ev-end" type="date" className={`form-control${errors.endDate ? " is-invalid" : ""}`} value={form.endDate} min={form.startDate || undefined} onChange={set("endDate")} />
                  <div className="invalid-feedback">{errors.endDate}</div>
                </div>
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="ev-time">Time</label>
                  <input id="ev-time" className="form-control" value={form.time} onChange={set("time")} placeholder="6:00 PM" />
                </div>
              </div>
              {!form.startDate && (
                <div className="mb-3">
                  <label className="form-label" htmlFor="ev-date-text">Date text <span className="text-muted fw-normal">(if there is no exact date)</span></label>
                  <input id="ev-date-text" className="form-control" value={form.date} onChange={set("date")} placeholder="Every Sunday in March" />
                </div>
              )}
              <div className="mb-3">
                <label className="form-label" htmlFor="ev-address">Venue / address</label>
                <input id="ev-address" className="form-control" value={form.address} onChange={set("address")} />
              </div>
              <div>
                <label className="form-label" htmlFor="ev-desc">Description</label>
                <textarea id="ev-desc" rows={4} className="form-control" value={form.description} onChange={set("description")} placeholder="Join us for…" />
              </div>
            </div>
          </div>

          <div className="adm-card">
            <div className="adm-card__body">
              <div className="adm-section-title">Tickets / registration</div>
              <div className="row g-3">
                <div className="col-sm-8">
                  <label className="form-label" htmlFor="ev-link">Link</label>
                  <input id="ev-link" type="url" className={`form-control${errors.link ? " is-invalid" : ""}`} value={form.link} onChange={set("link")} placeholder="https://www.zeffy.com/…" />
                  <div className="invalid-feedback">{errors.link}</div>
                  <div className="form-text">Leave empty to hide the button.</div>
                </div>
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="ev-btn">Button text</label>
                  <input id="ev-btn" className="form-control" list="ev-btn-options" value={form.buttonText} onChange={set("buttonText")} />
                  <datalist id="ev-btn-options">
                    {BUTTON_SUGGESTIONS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>
          </div>

          <div className="adm-card">
            <div className="adm-card__body">
              <div className="adm-section-title">Image</div>
              <ImagePicker value={form.eventimage} onChange={pickImage} />

              <div className="adm-section-title mt-4">Card design</div>
              <div className="adm-choice-grid">
                {EVENT_DESIGNS.map((d) => (
                  <button type="button" key={d.value} className={`adm-choice${form.design === d.value ? " is-selected" : ""}`} onClick={() => set("design")(d.value)} aria-pressed={form.design === d.value}>
                    <DesignThumb design={d.value} />
                    {d.label}
                    <small>{d.hint}</small>
                  </button>
                ))}
              </div>

              <div className="adm-section-title mt-4">Colours</div>
              <div className="adm-choice-grid">
                {EVENT_THEMES.map((t) => (
                  <button type="button" key={t.value} className={`adm-choice${form.theme === t.value ? " is-selected" : ""}`} onClick={() => set("theme")(t.value)} aria-pressed={form.theme === t.value}>
                    <span className="adm-swatch">
                      {t.swatch.map((c) => (
                        <span key={c} style={{ background: c }} />
                      ))}
                    </span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="adm-card">
            <div className="adm-card__body">
              <div className="adm-section-title">Visibility</div>
              <div className="form-check form-switch mb-2">
                <input className="form-check-input" type="checkbox" role="switch" id="ev-published" checked={form.isPublished} onChange={set("isPublished")} />
                <label className="form-check-label" htmlFor="ev-published">Show this event on the website</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" role="switch" id="ev-autohide" checked={form.hideAfterEnd} onChange={set("hideAfterEnd")} disabled={!form.startDate} />
                <label className="form-check-label" htmlFor="ev-autohide">
                  Hide automatically after the event is over
                  {!form.startDate && <span className="text-muted"> (needs a date)</span>}
                </label>
              </div>
            </div>
          </div>
        </div>

        <aside className="adm-preview">
          <div className="adm-card">
            <div className="adm-card__head">
              <h3>Live preview</h3>
              <span className="small text-muted">As visitors will see it</span>
            </div>
            <div className="adm-card__body">
              <div className="adm-preview__stage">
                <EventCard event={form} preview />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}

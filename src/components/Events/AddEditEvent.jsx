//AddEditEvent.js
import React, { useState, useEffect } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { EVENT_ICONS } from "./EventItem";

const EMPTY_EVENT = {
  title: "",
  subtitle: "",
  date: "",
  time: "",
  address: "",
  description: "",
  link: "",
  buttonText: "Buy Tickets",
  eventimage: "deepa",
};

const AddEditEvent = ({ show, handleClose, isEdit, currentEvent, handleSave }) => {
  const [eventData, setEventData] = useState(EMPTY_EVENT);
  const [error, setError] = useState("");

  useEffect(() => {
    if (show) {
      setEventData(isEdit && currentEvent ? { ...EMPTY_EVENT, ...currentEvent } : EMPTY_EVENT);
      setError("");
    }
  }, [show, isEdit, currentEvent]);

  const handleChange = (e) => {
    setEventData({ ...eventData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!eventData.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (eventData.link && !/^https?:\/\//i.test(eventData.link.trim())) {
      setError("Ticket link must start with http:// or https://");
      return;
    }
    handleSave(eventData);
  };

  const iconIsPreset = !!EVENT_ICONS[eventData.eventimage];

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>{isEdit ? "Edit Event" : "Add Event"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit}>
          <label className="mb-1">Title *</label>
          <input
            type="text"
            name="title"
            value={eventData.title}
            onChange={handleChange}
            placeholder="SHS Diwali 2026"
            className="form-control mb-2"
          />
          <label className="mb-1">Subtitle</label>
          <input
            type="text"
            name="subtitle"
            value={eventData.subtitle}
            onChange={handleChange}
            placeholder="Celebrate Diwali with SHS family and friends"
            className="form-control mb-2"
          />
          <div className="form-row">
            <div className="col-7">
              <label className="mb-1">Date</label>
              <input
                type="text"
                name="date"
                value={eventData.date}
                onChange={handleChange}
                placeholder="Saturday, November 14 2026"
                className="form-control mb-2"
              />
            </div>
            <div className="col-5">
              <label className="mb-1">Time</label>
              <input
                type="text"
                name="time"
                value={eventData.time}
                onChange={handleChange}
                placeholder="6:00 PM"
                className="form-control mb-2"
              />
            </div>
          </div>
          <label className="mb-1">Address</label>
          <input
            type="text"
            name="address"
            value={eventData.address}
            onChange={handleChange}
            placeholder="217 College Ave N, Sarnia"
            className="form-control mb-2"
          />
          <label className="mb-1">Description</label>
          <textarea
            name="description"
            rows={3}
            value={eventData.description}
            onChange={handleChange}
            placeholder="Join us for ..."
            className="form-control mb-2"
          />
          <label className="mb-1">Ticket / Registration Link</label>
          <input
            type="url"
            name="link"
            value={eventData.link}
            onChange={handleChange}
            placeholder="https://www.zeffy.com/..."
            className="form-control mb-2"
          />
          <label className="mb-1">Button Text</label>
          <input
            type="text"
            name="buttonText"
            value={eventData.buttonText}
            onChange={handleChange}
            placeholder="Buy Tickets"
            className="form-control mb-2"
          />
          <label className="mb-1">Card Icon</label>
          <select
            className="form-control mb-2"
            value={iconIsPreset ? eventData.eventimage : "custom"}
            onChange={(e) =>
              setEventData({
                ...eventData,
                eventimage: e.target.value === "custom" ? "" : e.target.value,
              })
            }
          >
            {Object.entries(EVENT_ICONS).map(([key, icon]) => (
              <option key={key} value={key}>
                {icon.label}
              </option>
            ))}
            <option value="custom">Custom image URL</option>
          </select>
          {!iconIsPreset && (
            <input
              type="url"
              name="eventimage"
              value={eventData.eventimage}
              onChange={handleChange}
              placeholder="https://... (image URL)"
              className="form-control mb-2"
            />
          )}
          {error && <div className="text-danger mb-2">{error}</div>}
          <Button type="submit" variant="primary" className="w-100">
            {isEdit ? "Save Changes" : "Add Event"}
          </Button>
        </form>
      </Modal.Body>
    </Modal>
  );
};

export default AddEditEvent;

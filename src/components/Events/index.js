import React, { useContext, useState, useEffect } from "react";
import AddEditEvent from "./AddEditEvent";
import EventItem from "./EventItem";
import eventContext from "../../context/event/EventContext";
import deepa from "../../assets/images/deepa.png";
import Loader from "../Loader";

// hideWhenEmpty: on the home page, render nothing for visitors when there are no events.
const Events = ({ hideWhenEmpty = false, heading = "Upcoming Events" }) => {
  const { event, getEvent, addEvent, editEvent, deleteEvent, loading } =
    useContext(eventContext);

  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);
  const isAdmin = !!localStorage.getItem("adminToken");

  useEffect(() => {
    getEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = (data) => {
    if (isEdit) {
      editEvent(data._id, data);
    } else {
      addEvent(data);
    }
    setShowModal(false);
  };

  const handleEdit = (ev) => {
    setCurrentEvent(ev);
    setIsEdit(true);
    setShowModal(true);
  };

  const handleAdd = () => {
    setCurrentEvent(null);
    setIsEdit(false);
    setShowModal(true);
  };

  if (hideWhenEmpty && !isAdmin && !loading && event.length === 0) {
    return null;
  }

  return (
    <div className="events-section" style={{ fontFamily: "Georgia, Times New Roman, Times, serif" }}>
      <div style={{ maxWidth: "1400px", margin: "auto" }}>
        <div className="container-fluid pl-0 pr-0 pt-3 pb-3">
          <div className="inpagecontent mb-3">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                maxWidth: "500px",
                margin: "auto",
              }}
            >
              <img src={deepa} style={{ width: "40px" }} alt="decorative" />
              <h1 className="headclass mb-0 mt-1 text-center">{heading}</h1>
              <img src={deepa} style={{ width: "40px" }} alt="decorative" />
            </div>
          </div>

          {isAdmin && (
            <div className="text-right mb-2">
              <button className="btn btn-primary" onClick={handleAdd}>
                <i className="fa-solid fa-plus"></i> Add Event
              </button>
            </div>
          )}

          {loading && <Loader />}
          {!loading && event.length === 0 && (
            <div className="text-center">
              <p>No events found. Please check back later!</p>
            </div>
          )}
          {!loading && event.length > 0 && (
            <div className="ticket-card-grid">
              {event.map((ev) => (
                <EventItem
                  key={ev._id}
                  event={ev}
                  handleEdit={handleEdit}
                  handleDelete={deleteEvent}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <AddEditEvent
        show={showModal}
        handleClose={() => setShowModal(false)}
        isEdit={isEdit}
        currentEvent={currentEvent}
        handleSave={handleSave}
      />
    </div>
  );
};

export default Events;

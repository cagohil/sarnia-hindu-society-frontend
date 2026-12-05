import { useState } from "react";
import { toast } from "react-toastify";
import EventContext from "./EventContext";

const EVENT_FIELDS = [
  "title",
  "subtitle",
  "eventimage",
  "description",
  "time",
  "date",
  "address",
  "link",
  "buttonText",
];

const toPayload = (data) =>
  EVENT_FIELDS.reduce((acc, field) => {
    acc[field] = data[field] ?? "";
    return acc;
  }, {});

const EventState = (props) => {
  const host = "https://sarnia.vercel.app"; // Replace with your backend URL

  const [event, setEvent] = useState([]);
  const [loading, setLoading] = useState(false);

  // Get all events (backend returns newest first)
  const getEvent = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${host}/api/events/fetchallevents`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const json = await response.json();
      setEvent(Array.isArray(json) ? json : []);
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  // Add an event
  const addEvent = async (data) => {
    setLoading(true);
    try {
      const response = await fetch(`${host}/api/events/addevent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          adminToken: localStorage.getItem("adminToken"),
        },
        body: JSON.stringify(toPayload(data)),
      });

      if (!response.ok) throw new Error("Failed to add event");

      const newEvent = await response.json();
      setEvent((prevEvents) => [newEvent, ...prevEvents]);
      toast.success("Event added successfully!");
    } catch (error) {
      console.error("Error adding event:", error);
      toast.error("Failed to add event");
    } finally {
      setLoading(false);
    }
  };

  // Edit an event
  const editEvent = async (id, data) => {
    setLoading(true);
    try {
      const payload = toPayload(data);
      const response = await fetch(`${host}/api/events/updateevent/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          adminToken: localStorage.getItem("adminToken"),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to update event");

      setEvent((prevEvents) =>
        prevEvents.map((ev) => (ev._id === id ? { ...ev, ...payload } : ev))
      );
      toast.success("Event updated successfully!");
    } catch (error) {
      console.error("Error editing event:", error);
      toast.error("Failed to update event");
    } finally {
      setLoading(false);
    }
  };

  // Delete an event
  const deleteEvent = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(`${host}/api/events/deleteevent/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          adminToken: localStorage.getItem("adminToken"),
        },
      });

      if (!response.ok) throw new Error("Failed to delete event");

      setEvent((prevEvents) => prevEvents.filter((ev) => ev._id !== id));
      toast.success("Event deleted successfully!");
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Failed to delete event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <EventContext.Provider
      value={{ event, getEvent, addEvent, editEvent, deleteEvent, loading }}
    >
      {props.children}
    </EventContext.Provider>
  );
};

export default EventState;

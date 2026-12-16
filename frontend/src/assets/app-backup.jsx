import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/events";

function App() {
  const [events, setEvents] = useState([]);
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [loading, setLoading] = useState(true);

  // Load events from MongoDB
  const fetchEvents = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Could not load events");
      const data = await response.json();
      setEvents(data);
    } catch (error) {
      alert("Events load ஆகவில்லை. Backend running-ல் இருக்கிறதா பார்க்கவும்.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Add event to MongoDB
  const addEvent = async () => {
    if (!eventName || !eventDate || !eventLocation) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: eventName,
          date: eventDate,
          location: eventLocation,
        }),
      });

      if (!response.ok) throw new Error("Could not save event");

      setEventName("");
      setEventDate("");
      setEventLocation("");
      await fetchEvents();
    } catch (error) {
      alert("Event save ஆகவில்லை. மீண்டும் முயற்சி செய்யவும்.");
    }
  };

  // Delete event from MongoDB
  const deleteEvent = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Could not delete event");

      await fetchEvents();
    } catch (error) {
      alert("Event delete ஆகவில்லை.");
    }
  };

  return (
    <div className="dashboard">
      <header>
        <h1>Event Management Dashboard</h1>
        <p>Welcome to your Event Manager</p>
      </header>

      <div className="cards">
        <div className="card">
          <h3>Total Events</h3>
          <h2>{events.length}</h2>
        </div>

        <div className="card">
          <h3>Upcoming Events</h3>
          <h2>{events.filter((event) => new Date(event.date) >= new Date(new Date().toDateString())).length}</h2>
        </div>
      </div>

      <section className="content">
        <h2>Add New Event</h2>

        <div className="event-form">
          <input
            type="text"
            placeholder="Event Name"
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
          />

          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />

          <input
            type="text"
            placeholder="Event Location"
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
          />

          <button onClick={addEvent}>Add Event</button>
        </div>
      </section>

      <section className="content">
        <h2>Events List</h2>

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p>No events found. Add your first event!</p>
        ) : (
          events.map((event) => (
            <div className="card" key={event._id}>
              <h3>{event.name}</h3>
              <p>Date: {new Date(event.date).toLocaleDateString()}</p>
              <p>Location: {event.location}</p>
              <button onClick={() => deleteEvent(event._id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;
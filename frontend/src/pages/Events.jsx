import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../firebase/firebase";
import styles from "./Events.module.css";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("date", "asc"));
        const snapshot = await getDocs(q);
        setEvents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <p className={styles.page}>Loading events...</p>;
  if (events.length === 0) return <p className={styles.page}>No events found.</p>;

  return (
    <div className={styles.page}>
      <h2>All Events</h2>
      <div className={styles.eventsGrid}>
        {events.map((event) => (
          <Link
            to={`/event/${event.id}`}
            key={event.id}
            className={styles.eventCard}
            style={{
              backgroundImage: `linear-gradient(
                rgba(0,0,0,s0.55),
                rgba(0,0,0,0.55)
              ), url(${event.imageUrl || "/fallback-event.jpg"})`
            }}
          >
            <div className={styles.cardContent}>
              <h3>{event.name}</h3>
              <p>{event.date}</p>
              <span>{event.venue}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Events;

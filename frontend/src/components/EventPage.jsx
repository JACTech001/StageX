import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from "firebase/firestore";
import { db, storage } from "../firebase/firebase";
import { ref as storageRef, getDownloadURL } from "firebase/storage";
import styles from "./EventPage.module.css";

const EventPage = () => {
  const { id } = useParams(); // event ID from URL
  const [event, setEvent] = useState(null);
  const [agenda, setAgenda] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // Fetch event data
        const docSnap = await getDoc(doc(db, "events", id));
        if (docSnap.exists()) {
          const ev = { id: docSnap.id, ...docSnap.data() };
          if (ev.imageUrl && !ev.imageUrl.startsWith("http") && !ev.imageUrl.startsWith("data:")) {
            try {
              ev.imageUrl = await getDownloadURL(storageRef(storage, ev.imageUrl));
            } catch (e) {
              console.warn("Failed to resolve event image URL:", e);
            }
          }
          setEvent(ev);
        }

        // Fetch agenda for this event
        const q = query(
          collection(db, "agendas"),
          where("eventId", "==", id),
          orderBy("startTime", "asc")
        );
        const snapshot = await getDocs(q);
        setAgenda(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Error fetching event or agenda:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) return <p className={styles.page}>Loading event...</p>;
  if (!event) return <p className={styles.page}>Event not found.</p>;

  return (
    <div className={styles.page}>
      {/* Navigation */}
      <div className={styles.topBar}>
        <Link to="/events" className={styles.viewAllBtn}>
          ← View All Events
        </Link>
      </div>

      {/* Event Hero */}
      <div
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(
            rgba(0,0,0,0.6),
            rgba(0,0,0,0.6)
          ), url(${event.imageUrl || "/fallback-event.jpg"})`
        }}
      >
        <h1 className={styles.title}>{event.name}</h1>
        <p className={styles.date}>
          {event.date} {event.time && `• ${event.time}`}
        </p>
        <span className={styles.venue}>{event.venue}</span>
      </div>

      {/* Event Description */}
      <div className={styles.content}>
        {event.description && (
          <p className={styles.description}>{event.description}</p>
        )}

        {/* Agenda Section */}
        <h3 className={styles.sectionTitle}>Event Agenda</h3>

        {agenda.length === 0 ? (
          <p className={styles.empty}>No agenda items yet.</p>
        ) : (
          <div className={styles.agendaGrid}>
            {agenda.map(item => (
              <div key={item.id} className={styles.agendaCard}>
                <div className={styles.time}>
                  {item.startTime} – {item.endTime}
                </div>
                <h4 className={styles.agendaTitle}>{item.title}</h4>
                {item.speaker && (
                  <p className={styles.speaker}>Speaker: {item.speaker}</p>
                )}
                {item.location && (
                  <p className={styles.location}>📍 {item.location}</p>
                )}
                {item.description && (
                  <p className={styles.agendaDescription}>{item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Link to Full Agenda */}
        <Link to={`/agenda/${id}`} className={styles.fullAgendaBtn}>
          View Full Agenda →
        </Link>
      </div>
    </div>
  );
};

export default EventPage;

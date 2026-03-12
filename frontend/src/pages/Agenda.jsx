import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebase";
import styles from "./Agenda.module.css";

const Agenda = () => {
  const { eventId } = useParams();
  const [agenda, setAgenda] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgenda = async () => {
      try {
        if (!eventId) {
          console.error("Agenda: eventId is missing");
          setLoading(false);
          return;
        }

        const q = query(
          collection(db, "agendas"),
          where("eventId", "==", eventId),
          orderBy("startTime", "asc")
        );

        const snapshot = await getDocs(q);

        const agendaItems = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setAgenda(agendaItems);
      } catch (error) {
        console.error("Error fetching agenda:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAgenda();
  }, [eventId]);

  if (loading) {
    return <p className={styles.page}>Loading agenda...</p>;
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <h2>Event Agenda</h2>
        <Link to={`/event/${eventId}`} className={styles.backLink}>
          ← Back to Event
        </Link>
      </div>

      {/* Agenda Content */}
      {agenda.length === 0 ? (
        <p className={styles.empty}>No agenda items added yet.</p>
      ) : (
        <div className={styles.agendaList}>
          {agenda.map(item => (
            <div key={item.id} className={styles.agendaCard}>
              <div className={styles.time}>
                <span>{item.startTime}</span>
                <span className={styles.separator}>–</span>
                <span>{item.endTime}</span>
              </div>

              <h3 className={styles.title}>{item.title}</h3>

              {item.speaker && (
                <p className={styles.speaker}>
                  Speaker: {item.speaker}
                </p>
              )}

              {item.description && (
                <p className={styles.description}>
                  {item.description}
                </p>
              )}

              {item.location && (
                <p className={styles.location}>
                  📍 {item.location}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Agenda;

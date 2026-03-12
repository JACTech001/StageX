import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";
import styles from "./MyTickets.module.css";

const MyTickets = () => {
  const { user } = useUser();
  const [tickets, setTickets] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const fetchTickets = async () => {
      const q = query(collection(db, "tickets"), where("userId", "==", user.id));
      const snap = await getDocs(q);
      setTickets(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    fetchTickets();
  }, [user]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>My Tickets</h2>
      </div>

      {tickets.length === 0 && (
        <div className={styles.empty}>
          <h3>No tickets yet</h3>
          <p>You haven’t claimed any tickets yet.</p>
        </div>
      )}

      <div className={styles.ticketGrid}>
        {tickets.map(ticket => (
          <div key={ticket.id} className={styles.ticketCard}>

            {/* EVENT IMAGE BANNER */}
            {ticket.eventImage && (
              <div className={styles.eventBanner}>
                <img src={ticket.eventImage} alt={ticket.eventName} />
              </div>
            )}

            <div className={styles.ticketTop}>
              <span className={styles.ticketType}>{ticket.ticketType}</span>
              <span className={`${styles.status} ${ticket.used ? styles.used : styles.valid}`}>
                {ticket.used ? "Used" : "Valid"}
              </span>
            </div>

            <div className={styles.eventName}>{ticket.eventName}</div>
            <div className={styles.ticketCode}>{ticket.ticketCode}</div>
            <div className={styles.date}>
              {ticket.createdAt?.toDate().toLocaleDateString() || "N/A"}
            </div>

            <div className={styles.actions}>
              <button
                className={styles.viewBtn}
                onClick={() => navigate(`/my-tickets/${ticket.id}`)}
              >
                View Ticket
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyTickets;

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { collection, addDoc, Timestamp, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import styles from "./GetTicket.module.css";

const GetTicket = () => {
  const [selectedTier, setSelectedTier] = useState("standard");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventsList, setEventsList] = useState([]);

  const { user } = useUser();
  const navigate = useNavigate();

  // FETCH EVENTS FROM FIRESTORE (Admin uploaded events)
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const snapshot = await getDocs(collection(db, "events"));
        const events = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setEventsList(events);

        if (events.length > 0) {
          setSelectedEvent(events[0].id);
        }
      } catch (error) {
        console.error("Error loading events:", error);
      }
    };

    fetchEvents();
  }, []);

  // CLAIM TICKET
  const handleClaimTicket = async () => {
    if (!user) {
      alert("You must be logged in to claim a ticket.");
      return;
    }

    const selectedEventData = eventsList.find(e => e.id === selectedEvent);

    if (!selectedEventData) {
      alert("Please select an event.");
      return;
    }

    const ticketCode = `STX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const ticketData = {
      userId: user.id,
      ticketType: selectedTier.toUpperCase(),
      ticketCode,
      eventId: selectedEventData.id,
      eventName: selectedEventData.name,
      eventDate: selectedEventData.date,
      eventTime: selectedEventData.time,
      eventVenue: selectedEventData.venue,
      eventImage: selectedEventData.imageUrl,
      used: false,
      createdAt: Timestamp.now(),
    };

    try {
      const docRef = await addDoc(collection(db, "tickets"), ticketData);
      navigate(`/my-tickets/${docRef.id}`);
    } catch (error) {
      console.error("Error creating ticket:", error);
      alert("Failed to claim ticket. Try again.");
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.breadcrumb}>
          <span>Events</span>
          <span className={styles.separator}>›</span>
          <strong>Registration</strong>
        </div>
        <Link to="/">
          <button className={styles.backBtn}>← home</button>
        </Link>
      </header>

      <section className={styles.content}>

        {/* LEFT SIDE — EVENTS FROM ADMIN */}
        <div className={styles.eventInfo}>
          {eventsList.map(event => (
            <div
              key={event.id}
              className={`${styles.eventCard} ${selectedEvent === event.id ? styles.active : ""}`}
              onClick={() => setSelectedEvent(event.id)}
            >
              {event.imageUrl && (
                <div
                  className={styles.coverImage}
                  style={{
                    backgroundImage: `url(${event.imageUrl})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
              )}

              <div className={styles.eventBody}>
                <h2>{event.name}</h2>
                <p className={styles.description}>{event.description}</p>

                <div className={styles.meta}>
                  <div>
                    <strong>{event.date}</strong>
                    <span>{event.time}</span>
                  </div>

                  <div>
                    <strong>{event.venue}</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT SIDE — TICKET TYPE */}
        <div className={styles.ticketSection}>
          <h3>Select Your Registration</h3>
          <p className={styles.subtext}>All registrations are free of charge.</p>

          <div className={styles.ticketOptions}>
            <label className={`${styles.ticketCard} ${selectedTier === "standard" ? styles.active : ""}`}>
              <input
                type="radio"
                name="tickets"
                checked={selectedTier === "standard"}
                onChange={() => setSelectedTier("standard")}
              />
              <div>
                <h4>Standard Pass</h4>
                <p>Full event access</p>
              </div>
              <strong>Free</strong>
            </label>

            <label className={`${styles.ticketCard} ${selectedTier === "vip" ? styles.active : ""}`}>
              <input
                type="radio"
                name="tickets"
                checked={selectedTier === "vip"}
                onChange={() => setSelectedTier("vip")}
              />
              <div>
                <h4>VIP Access</h4>
                <p>Reserved seating & private networking</p>
              </div>
              <strong>Free</strong>
            </label>
          </div>

          <div className={styles.checkout}>
            <div className={styles.total}>
              <span>Order Total</span>
              <strong>$0.00</strong>
            </div>

            <button className={styles.claimBtn} onClick={handleClaimTicket}>
              Claim Free Ticket
            </button>

            <p className={styles.note}>
              Instant registration confirmation will be sent via email
            </p>
          </div>
        </div>

      </section>
    </main>
  );
};

export default GetTicket;

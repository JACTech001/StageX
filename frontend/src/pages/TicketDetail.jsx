import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas";
import styles from "./TicketDetail.module.css";

const TicketDetail = () => {
  const { id } = useParams(); // Firestore document ID
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  const ticketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const ref = doc(db, "tickets", id);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setTicket({ id: snap.id, ...snap.data() });
        } else {
          setTicket(null);
        }
      } catch (error) {
        console.error("Error fetching ticket:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [id]);

  const downloadTicket = async () => {
    if (!ticketRef.current) return;

    const canvas = await html2canvas(ticketRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
    });

    const link = document.createElement("a");
    link.download = `ticket-${ticket.ticketCode}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (loading) {
    return <p className={styles.page}>Loading ticket...</p>;
  }

  if (!ticket) {
    return (
      <div className={styles.page}>
        <p>No ticket found. Please claim a ticket first.</p>
        <Link to="/gettickets">Get Ticket</Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* BACK BUTTON */}
      <div className={styles.backWrapper}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      <div className={styles.ticketCard} ref={ticketRef}>
        <div className={styles.header}>
          <span className={styles.pass}>{ticket.ticketType} PASS</span>
          <span className={styles.ticketId}>{ticket.ticketCode}</span>
        </div>

        <h2>{ticket.eventName}</h2>
        <p className={styles.organizer}>{ticket.eventVenue}</p>
        <p className={styles.organizer}>
          {ticket.eventDate} - {ticket.eventTime}
        </p>


        <div
  className={styles.qrWrapper}
  style={{
    backgroundImage: ticket.eventImage
      ? `url(${ticket.eventImage})`
      : "none",
  }}
>
  <div className={styles.qrOverlay}>
    <div className={styles.qrBox}>
      <QRCodeSVG
        value={JSON.stringify({
          ticketCode: ticket.ticketCode,
          eventId: ticket.eventId,
          userId: ticket.userId,
        })}
        size={140}
      />
    </div>

    <p className={styles.qrHint}>Scan at event entrance</p>
  </div>
</div>


        <hr />

        <div className={styles.metaGrid}>
          <div>
            <span className={styles.label}>Ticket Type</span>
            <div className={styles.value}>{ticket.ticketType}</div>
          </div>

          <div>
            <span className={styles.label}>Status</span>
            <div className={styles.value}>
              {ticket.used ? "Used" : "Valid"}
            </div>
          </div>

          <div className={styles.fullWidth}>
            <span className={styles.label}>Issued On</span>
            <div className={styles.value}>
              {ticket.createdAt?.toDate().toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={downloadTicket}>
          Download Ticket
        </button>

        <Link to="/gettickets">
          <button className={styles.secondaryBtn}>Get Another Ticket</button>
        </Link>
      </div>
    </div>
  );
};

export default TicketDetail;

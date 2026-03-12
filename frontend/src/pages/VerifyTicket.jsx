import { useState } from "react";
import { db } from "../firebase/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Html5QrcodeScanner } from "html5-qrcode";
import styles from "./VerifyTicket.module.css";

const VerifyTicket = () => {
  const [ticketCode, setTicketCode] = useState("");
  const [ticketData, setTicketData] = useState(null);
  const [status, setStatus] = useState("");
  const [scannerStarted, setScannerStarted] = useState(false);

  const verifyTicketCode = async (code) => {
    setStatus("Checking ticket...");
    setTicketData(null);

    try {
      const q = query(
        collection(db, "tickets"),
        where("ticketCode", "==", code.toUpperCase())
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setStatus("❌ Ticket not found");
        return;
      }

      const ticketDoc = snapshot.docs[0];
      const data = ticketDoc.data();

      setTicketData({
        id: ticketDoc.id,
        ...data,
      });

      if (data.used) {
        setStatus("⚠️ Ticket already used");
      } else {
        setStatus("✅ Valid ticket");
      }
    } catch (err) {
      console.error(err);
      setStatus("Error verifying ticket");
    }
  };

  // manual input verify
  const handleVerify = () => {
    if (!ticketCode.trim()) return;
    verifyTicketCode(ticketCode);
  };

  // start camera scanner
  const startScanner = () => {
    if (scannerStarted) return;

    const scanner = new Html5QrcodeScanner("qr-reader", {
      fps: 10,
      qrbox: 250,
    });

    scanner.render(
      (decodedText) => {
        verifyTicketCode(decodedText);
        scanner.clear();
      },
      (error) => console.warn(error)
    );

    setScannerStarted(true);
  };

  // mark ticket used
  const markAsUsed = async () => {
    if (!ticketData) return;

    try {
      const ref = doc(db, "tickets", ticketData.id);
      await updateDoc(ref, { used: true });

      setTicketData({ ...ticketData, used: true });
      setStatus("✔ Ticket confirmed and marked as used");
    } catch (err) {
      console.error(err);
      alert("Failed to update ticket");
    }
  };

  return (
    <div className={styles.page}>
      <h2>Ticket Verification</h2>
      <p className={styles.sub}>
        Enter ticket code OR scan QR to validate entry
      </p>

      {/* manual input */}
      <div className={styles.searchBox}>
        <input
          type="text"
          placeholder="Enter ticket code"
          value={ticketCode}
          onChange={(e) => setTicketCode(e.target.value)}
        />
        <button onClick={handleVerify}>Verify</button>
      </div>

      {/* camera scanner */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={startScanner} className={styles.scanBtn}>
          📷 Scan QR Code
        </button>
        <div id="qr-reader" style={{ marginTop: "10px" }}></div>
      </div>

      {status && <div className={styles.status}>{status}</div>}

      {ticketData && (
        <div className={styles.ticketCard}>
          <h3>{ticketData.event.name}</h3>

          <p><strong>Venue:</strong> {ticketData.event.venue}</p>
          <p><strong>Date:</strong> {ticketData.event.date}</p>
          <p><strong>Ticket Type:</strong> {ticketData.ticketType}</p>
          <p><strong>Status:</strong> {ticketData.used ? "Used" : "Unused"}</p>

          {!ticketData.used && (
            <button className={styles.confirmBtn} onClick={markAsUsed}>
              Confirm Entry
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyTicket;

import { useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebase";

const AdminTicketScanner = () => {

  useEffect(() => {

    let scanner;

    const startScanner = () => {
      scanner = new Html5QrcodeScanner(
        "scanner",
        { fps: 10, qrbox: 250 },
        false
      );

      scanner.render(async (decodedText) => {

        try {
          // stop scanner temporarily after scan
          await scanner.clear();

          // decode QR JSON
          let parsedData;
          try {
            parsedData = JSON.parse(decodedText);
          } catch {
            alert("Invalid QR format ❌");
            startScanner();
            return;
          }

          const ticketCode = parsedData.ticketCode;

          if (!ticketCode) {
            alert("Invalid QR content ❌");
            startScanner();
            return;
          }

          // find ticket
          const q = query(
            collection(db, "tickets"),
            where("ticketCode", "==", ticketCode)
          );

          const snapshot = await getDocs(q);

          if (snapshot.empty) {
            alert("❌ Ticket not found");
            startScanner();
            return;
          }

          const ticketDoc = snapshot.docs[0];
          const ticketData = ticketDoc.data();

          if (ticketData.used) {
            alert("⚠️ Ticket already used");
            startScanner();
            return;
          }

          // mark ticket used
          await updateDoc(doc(db, "tickets", ticketDoc.id), {
            used: true,
          });

          alert("VALID TICKET — ENTRY ALLOWED ✅");

          // 🔥 restart scanner automatically
          startScanner();

        } catch (err) {
          console.error("Scanner error:", err);
          alert("Error verifying ticket");
          startScanner();
        }

      });
    };

    // start first scan
    startScanner();

    return () => {
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };

  }, []);

  return (
    <div>
      <h2>Scan Ticket QR</h2>
      <div id="scanner" style={{ width: "100%" }} />
    </div>
  );
};

export default AdminTicketScanner;

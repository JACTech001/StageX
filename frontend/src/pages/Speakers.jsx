import { useEffect, useState } from "react";
import styles from "./Speakers.module.css";
import { collection, getDocs } from "firebase/firestore";
import { db, storage } from "../firebase/firebase";
import { ref as storageRef, getDownloadURL } from "firebase/storage";

const Speakers = () => {
  const [speakers, setSpeakers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "musicians"));
        const items = await Promise.all(
          snap.docs.map(async (d) => {
            const data = { id: d.id, ...d.data() };
            // resolve imageUrl if it's a storage path
            if (data.imageUrl && !data.imageUrl.startsWith("http") && !data.imageUrl.startsWith("data:")) {
              try {
                data.imageUrl = await getDownloadURL(storageRef(storage, data.imageUrl));
              } catch (e) {
                console.warn("Failed to resolve musician image URL:", e);
                data.imageUrl = null;
              }
            }
            return data;
          })
        );
        if (!cancelled) setSpeakers(items);
      } catch (err) {
        console.error("Error loading musicians:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => (cancelled = true);
  }, []);

  if (loading) return null;

  return (
    <main className={styles.speakersPage}>
      <section className={styles.speakers}>
        <div className={styles.sectionHeader}>
          <h3>Featured Musicians</h3>
          <span className={styles.viewAll}>View all →</span>
        </div>

        <div className={styles.speakerGrid}>
          {speakers.length === 0 ? (
            <p className={styles.empty}>No musicians yet.</p>
          ) : (
            speakers.map((speaker) => (
              <div key={speaker.id} className={styles.speakerCard}>
                <img
                  src={speaker.imageUrl || "/fallback-musician.jpg"}
                  alt={speaker.name}
                  className={styles.speakerImage}
                />
                <h4>{speaker.name}</h4>
                <p>{speaker.genre || speaker.role}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
};

export default Speakers;

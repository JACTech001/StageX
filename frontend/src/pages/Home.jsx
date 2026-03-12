import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db, storage } from "../firebase/firebase";
import { ref as storageRef, getDownloadURL } from "firebase/storage";
import styles from "./Home.module.css";
import Speakers from "./Speakers";

const Home = () => {
  const [featuredEvent, setFeaturedEvent] = useState(null);

  // Fetch latest event as Featured Event
  useEffect(() => {
    const fetchFeaturedEvent = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("date", "asc"), limit(1));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const docData = snapshot.docs[0];
          const data = { id: docData.id, ...docData.data() };

          // resolve storage paths to download URLs if needed
          if (data.imageUrl && !data.imageUrl.startsWith("http") && !data.imageUrl.startsWith("data:")) {
            try {
              data.imageUrl = await getDownloadURL(storageRef(storage, data.imageUrl));
            } catch (e) {
              console.warn("Failed to resolve featured image URL:", e);
            }
          }

          const featureKeys = ["featureImage1", "featureImage2", "featureImage3"];
          await Promise.all(
            featureKeys.map(async (k) => {
              if (data[k] && !data[k].startsWith("http") && !data[k].startsWith("data:")) {
                try {
                  data[k] = await getDownloadURL(storageRef(storage, data[k]));
                } catch (e) {
                  console.warn(`Failed to resolve ${k}:`, e);
                }
              }
            })
          );

          setFeaturedEvent(data);
        }
      } catch (err) {
        console.error("Error fetching featured event:", err);
      }
    };
    fetchFeaturedEvent();
  }, []);

  const [experiences, setExperiences] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const snap = await getDocs(query(collection(db, "experiences"), orderBy("title","asc"), limit(3)));
        const items = await Promise.all(
          snap.docs.map(async (d) => {
            const data = { id: d.id, ...d.data() };
            if (data.imageUrl && !data.imageUrl.startsWith("http") && !data.imageUrl.startsWith("data:")) {
              try {
                data.imageUrl = await getDownloadURL(storageRef(storage, data.imageUrl));
              } catch (e) {
                console.warn("Failed to resolve experience image URL:", e);
                data.imageUrl = null;
              }
            }
            return data;
          })
        );
        if (!cancelled) setExperiences(items);
      } catch (err) {
        console.error("Error loading experiences:", err);
      }
    };
    load();
    return () => (cancelled = true);
  }, []);

  if (!featuredEvent) {
    return <p className={styles.page}>Loading featured event...</p>;
  }

  return (
    <main className={styles.home}>
      {/* ================= HERO ================= */}
      <section className={styles.heroWrapper}>
        <div
          className={styles.hero}
          style={{
            backgroundImage: `linear-gradient(
              rgba(0,0,0,0.55),
              rgba(0,0,0,0.55)
            ), url(${featuredEvent.imageUrl || "/fallback-event.jpg"})`
          }}
        >
          <span className={styles.heroDate}>{featuredEvent.date}</span>

          <h1 className={styles.heroTitle}>{featuredEvent.name}</h1>

          <p className={styles.heroSubtitle}>
            {featuredEvent.description || "Join us for an unforgettable live experience."}
          </p>

          <div className={styles.heroButtons}>
            <SignedOut>
              <SignInButton>
                <button className={styles.primaryBtn}>Get Ticket</button>
              </SignInButton>
            </SignedOut>

            <SignedIn>
              <Link to="/gettickets">
                <button className={styles.primaryBtn}>Get Ticket</button>
              </Link>
            </SignedIn>

            <Link to="/events">
              <button className={styles.outlineBtn}>View Event</button>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FEATURED EVENT ================= */}
      <section className={styles.featuredEvent}>
        <h2>Featured Event</h2>

        <Link to={`/event/${featuredEvent.id}`} className={styles.eventCard}>
          {/* Event Image */}
          <div
            className={styles.eventImage}
            style={{
              backgroundImage: `url(${featuredEvent.imageUrl || "/fallback-event.jpg"})`,
            }}
          />

          {/* Event Info */}
          <div className={styles.eventInfo}>
            <h3>{featuredEvent.name}</h3>
            <p>{featuredEvent.venue}</p>
            <span>{featuredEvent.date}</span>
          </div>

          {/* Event Action */}
          <div className={styles.eventAction}>
            <span>View Details →</span>
          </div>
        </Link>
      </section>

      {/* ================= EXPERIENCE ================= */}
      <section className={styles.experience}>
        <div className={styles.experienceLeft}>
          <span className={styles.sectionTag}>Why StageX</span>
          <h2>Redefining Live Music Experiences</h2>
          <p>
            StageX brings fans closer to artists with immersive concerts,
            smooth ticketing, and well-organized event experiences.
          </p>
        </div>

        <div className={styles.experienceRight}>
          {/* Example dynamic feature cards (you can add imageUrl for each in Firebase) */}
          {experiences.length > 0 ? (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className={styles.featureCard}
                style={{ backgroundImage: `url(${exp.imageUrl || "/fallback-feature1.jpg"})` }}
              >
                <h4>{exp.title}</h4>
                <p>{exp.description}</p>
              </div>
            ))
          ) : (
            <>
              <div
                className={styles.featureCard}
                style={{ backgroundImage: `url(${featuredEvent.featureImage1 || "/fallback-feature1.jpg"})` }}
              >
                <h4>Live Performances</h4>
                <p>Experience top artists on stage.</p>
              </div>

              <div
                className={styles.featureCard}
                style={{ backgroundImage: `url(${featuredEvent.featureImage2 || "/fallback-feature2.jpg"})` }}
              >
                <h4>Secure Tickets</h4>
                <p>Digital tickets with QR validation.</p>
              </div>

              <div
                className={styles.featureCard}
                style={{ backgroundImage: `url(${featuredEvent.featureImage3 || "/fallback-feature3.jpg"})` }}
              >
                <h4>Organized Agenda</h4>
                <p>Know exactly what happens and when.</p>
              </div>
            </>
          )}
        </div>
      </section>

      
      <Speakers />

     
      <section
        className={styles.cta}
        style={{
          backgroundImage: `linear-gradient(
            rgba(0,0,0,0.65),
            rgba(0,0,0,0.65)
          ), url(${featuredEvent.imageUrl || "/fallback-event.jpg"})`,
        }}
      >
        <h2>Ready to Experience StageX?</h2>
        <p>Secure your ticket and be part of the vibe.</p>

        <div className={styles.ctaActions}>
          <SignedIn>
            <Link to="/gettickets">
              <button className={styles.primaryBtn}>Get Ticket</button>
            </Link>
          </SignedIn>

          <SignedOut>
            <SignInButton>
              <button className={styles.primaryBtn}>Register Now</button>
            </SignInButton>
          </SignedOut>
        </div>
      </section>
    </main>
  );
};

export default Home;

import { SignedIn, SignedOut, SignInButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import styles from "./About.module.css";

const About = () => {
  return (
    <main className={styles.aboutPage}>
      
      {/* ================= HERO ================= */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay}></div>

        <div className={styles.heroContent}>
          <span className={styles.heroTag}>About StageX</span>

          <h1>
            Building the Future of <span>Tech Events</span>
          </h1>

          <p>
            StageX is a modern tech conference experience bringing developers,
            creators, founders and innovators together. Learn, connect and
            experience the evolution of the web.
          </p>

          <div className={styles.heroButtons}>
            <SignedOut>
              <SignInButton>
                <button className={styles.primaryBtn}>
                  Register Interest
                </button>
              </SignInButton>
            </SignedOut>

            <SignedIn>
              <Link to="/gettickets">
                <button className={styles.primaryBtn}>
                  Get Tickets
                </button>
              </Link>
            </SignedIn>

            <Link to="/agenda">
              <button className={styles.outlineBtn}>
                View Agenda
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section className={styles.story}>
        <div className={styles.storyText}>
          <h2>Our Story</h2>
          <p>
            StageX started as a small developer gathering and evolved into a
            global event platform focused on real-world innovation. We focus on
            practical knowledge, networking and hands-on experiences that shape
            the next generation of builders.
          </p>
        </div>

        <div className={styles.storyStats}>
          <div>
            <h3>5K+</h3>
            <p>Attendees</p>
          </div>

          <div>
            <h3>120+</h3>
            <p>Speakers</p>
          </div>

          <div>
            <h3>30+</h3>
            <p>Countries</p>
          </div>
        </div>
      </section>

      {/* ================= MISSION ================= */}
      <section className={styles.mission}>
        <h2>Our Mission</h2>

        <p>
          We believe technology moves faster when people share knowledge. StageX
          exists to connect brilliant minds, empower learning, and inspire the
          next big innovation.
        </p>
      </section>

      {/* ================= TEAM ================= */}
      <section className={styles.team}>
        <h2>Meet the Organizers</h2>

        <div className={styles.teamGrid}>
          <div className={styles.teamCard}>
            <img src="/src/assets/speakers/Tech1.jpg" alt="Team member" />
            <h3>Marcus Chen</h3>
            <span>Event Director</span>
          </div>

          <div className={styles.teamCard}>
            <img src="/src/assets/speakers/Tech1.jpg" alt="Team member" />
            <h3>Aisha Bello</h3>
            <span>Community Lead</span>
          </div>

          <div className={styles.teamCard}>
            <img src="/src/assets/speakers/Tech1.jpg" alt="Team member" />
            <h3>Daniel Obi</h3>
            <span>Operations</span>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className={styles.cta}>
        <h2>Be Part of the Experience</h2>

        <p>
          Join developers, designers and tech leaders shaping the future.
        </p>

        <div className={styles.ctaButtons}>
          <SignedOut>
            <SignInButton>
              <button className={styles.primaryBtn}>
                Join Now
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <Link to="/gettickets">
              <button className={styles.primaryBtn}>
                Get Tickets
              </button>
            </Link>
          </SignedIn>
        </div>
      </section>

    </main>
  );
};

export default About;

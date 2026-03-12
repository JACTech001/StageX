import styles from "./Footer.module.css";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>◎</span>
            <span className={styles.logoText}>StageX</span>
          </div>
          <p className={styles.description}>
            The plug for music, entertainment and vibing.
          </p>
        </div>

        {/* Conference */}
        <div className={styles.column}>
          <h4>Concert</h4>
          <ul>
            <li>Musicians</li>
            <li>Agenda</li>
            <li>Venue & Travel</li>
            <li>Sponsorships</li>
          </ul>
        </div>

        {/* Resources */}
        <div className={styles.column}>
          <h4>Resources</h4>
          <ul>
            <li>Code of Conduct</li>
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
            <li>FAQ</li>
          </ul>
        </div>

        {/* Connect */}
        <div className={styles.column}>
          <h4>Connect</h4>
          <div className={styles.socials}>
            <div className={styles.socialIcon}>@</div>
            <div className={styles.socialIcon}>↗</div>
            <div className={styles.socialIcon}>RSS</div>
          </div>
          <p className={styles.copyright}>
            © 2026 StageX Events. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

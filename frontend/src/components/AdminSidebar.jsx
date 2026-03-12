import { useNavigate } from "react-router-dom";
import { useState } from "react";
import styles from "./AdminSidebar.module.css";

const AdminSidebar = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navItems = [
    { id: "add-event", label: "Add Event" },
    { id: "add-musician", label: "Add Musician" },
    { id: "add-experience", label: "Add Experience" },
    { id: "add-agenda", label: "Add Agenda" },
    { id: "events-table", label: "All Events" },
    { id: "musicians-table", label: "All Musicians" },
    { id: "experiences-table", label: "All Experiences" },
    { id: "agendas-table", label: "All Agendas" },
    { id: "verify-ticket", label: "Verify Tickets" },

  ];

  const handleNavClick = (sectionId) => {
    setOpen(false); // close sidebar on mobile after click
    if (onNavigate) {
      onNavigate(sectionId);
    } else {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <>
      {/* MOBILE MENU ICON */}
      <button
        className={styles.menuToggle}
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>

      {/* SIDEBAR */}
      <aside className={`${styles.sidebar} ${open ? styles.open : ""}`}>
        <div className={styles.logo}>
          <div>
            <p>Admin Console</p>
          </div>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={styles.navLink}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </aside>
    </>
  );
};

export default AdminSidebar;

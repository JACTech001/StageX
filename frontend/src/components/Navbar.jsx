// Navbar.jsx
import { Link } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  UserButton,
  SignInButton,
  useUser,
} from "@clerk/clerk-react";
import { useState } from "react";
import styles from "./Navbar.module.css";
import logo from "../assets/StageXlogo.png";

const Navbar = ({ eventId }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useUser();

  const isAdmin = user?.publicMetadata?.role === "admin";

  return (
    <header className={styles.navbar}>
      <div className={styles.container}>
        {/* Logo */}
        <div className={styles.logo}>
          <img src={logo} alt="StageX Logo" />
        </div>

        {/* Desktop Navigation */}
        <nav className={styles.links}>
          <Link to="/">Home</Link>
          <Link to="/speakers">Speakers</Link>
          <Link to="/events">All Events</Link>  {/* NEW */}
          <Link to="/about">About</Link>
          

          {isAdmin && <Link to="/admin">Admin Dashboard</Link>}

          <SignedIn>
            <Link to="/my-tickets">My Tickets</Link>
          </SignedIn>
          <SignedOut>
            <Link to="/sign-in">My Tickets</Link>
          </SignedOut>
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          <SignedOut>
            <Link to="/sign-in" className={styles.signInBtn}>
              Sign In
            </Link>
          </SignedOut>

          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>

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

          {/* Dynamic View Agenda button */}
          {eventId && (
            <Link to={`/agenda/${eventId}`}>
              <button className={styles.outlineBtn}>View Agenda</button>
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            className={styles.menuBtn}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/speakers" onClick={() => setMenuOpen(false)}>Speakers</Link>
          <Link to="/agenda" onClick={() => setMenuOpen(false)}>Agenda</Link>
          <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
          

          {isAdmin && (
            <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>
          )}

          <SignedIn>
            <Link to="/my-tickets" onClick={() => setMenuOpen(false)}>My Tickets</Link>
          </SignedIn>
          <SignedOut>
            <Link to="/sign-in" onClick={() => setMenuOpen(false)}>My Tickets</Link>
          </SignedOut>

          {/* Dynamic View Agenda link for mobile menu */}
          {eventId && (
            <Link to={`/agenda/${eventId}`} onClick={() => setMenuOpen(false)}>
              View Agenda
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;

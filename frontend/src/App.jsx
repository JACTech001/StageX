// App.jsx
import { Routes, Route } from "react-router-dom";
import "./App.css";

import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Speakers from "./pages/Speakers";
import TicketDetail from "./pages/TicketDetail";
import SignInPage from "./pages/SignIn";
import SignUpPage from "./pages/SignUp";
import GetTicket from "./pages/GetTicket";
import About from "./pages/About";
import MyTickets from "./pages/MyTickets";

// New pages
import AdminDashboard from "./pages/AdminDashboard";
import EventPage from "./components/EventPage";
import Events from "./pages/Events";
import Agenda from "./pages/Agenda";
import AdminTicketScanner from "./components/AdminTicketScanner";


function App() {
  return (
    <>
      <Navbar pageType="home" />
      <Routes>
        {/* Public pages */}

        <Route path="/" element={<Home />} />
        <Route path="/speakers" element={<Speakers />} />
        <Route path="/about" element={<About />} />
        <Route path="/gettickets" element={<GetTicket />} />
        <Route path="/event/:id" element={<EventPage />} />
        <Route path="/agenda/:eventId" element={<Agenda />} />
        <Route path="/events" element={<Events />} />
        <Route path="/adminticketscanner" element={<AdminTicketScanner />} />
"

        {/* Clerk auth */}
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />

        {/* Protected ticket pages */}
        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-tickets/:id"
          element={
            <ProtectedRoute>
              <TicketDetail />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default App;

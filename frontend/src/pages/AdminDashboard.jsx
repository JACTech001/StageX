import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useNavigate, Link } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import styles from "./AdminDashboard.module.css";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
import VerifyTicket from "./VerifyTicket";
import AdminTicketScanner from "../components/AdminTicketScanner";


const AdminDashboard = () => {
  const { user } = useUser();
  const navigate = useNavigate();

  const handleNavigate = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const [events, setEvents] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [agendas, setAgendas] = useState([]);
  const [musicians, setMusicians] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= EVENT STATE ================= */
  const [newEvent, setNewEvent] = useState({
    name: "",
    date: "",
    time: "",
    venue: "",
    description: "",
  });

  const [imagePreview, setImagePreview] = useState(null);
  // we'll store a data URL from a local file selection
  const [imageFile, setImageFile] = useState(null);
  const [savingEvent, setSavingEvent] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [editingAgendaId, setEditingAgendaId] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  /* ================= AGENDA STATE ================= */
  const [newAgenda, setNewAgenda] = useState({
    eventId: "",
    title: "",
    speaker: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
  });

  /* ================= MUSICIANS STATE ================= */
  const [newMusician, setNewMusician] = useState({
    name: "",
    genre: "",
    bio: "",
    imageUrl: "",
  });
  const [musicianImagePreview, setMusicianImagePreview] = useState(null);
  const [editingMusicianId, setEditingMusicianId] = useState(null);
  const [savingMusician, setSavingMusician] = useState(false);

  /* ================= EXPERIENCES STATE ================= */
  const [newExperience, setNewExperience] = useState({
    title: "",
    description: "",
    icon: "",
    imageUrl: "",
  });
  const [editingExperienceId, setEditingExperienceId] = useState(null);
  const [savingExperience, setSavingExperience] = useState(false);
  const [experienceImagePreview, setExperienceImagePreview] = useState(null);

  /* ================= ADMIN PROTECTION ================= */
  useEffect(() => {
    if (!user) return;
    if (user.publicMetadata.role !== "admin") {
      navigate("/");
    }
  }, [user, navigate]);

  /* ================= FETCH DATA ================= */
  const fetchData = async () => {
    const eventsSnap = await getDocs(
      query(collection(db, "events"), orderBy("date", "asc"))
    );
    setEvents(eventsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const attendeesSnap = await getDocs(collection(db, "attendees"));
    setAttendees(attendeesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const agendasSnap = await getDocs(query(collection(db, "agendas"), orderBy("startTime", "asc")));
    setAgendas(agendasSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const musiciansSnap = await getDocs(collection(db, "musicians"));
    setMusicians(musiciansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const experiencesSnap = await getDocs(collection(db, "experiences"));
    setExperiences(experiencesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    setLoading(false);
  };
  
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const eventsSnap = await getDocs(
          query(collection(db, "events"), orderBy("date", "asc"))
        );
        if (!cancelled)
          setEvents(eventsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        const attendeesSnap = await getDocs(collection(db, "attendees"));
        if (!cancelled)
          setAttendees(attendeesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // fetch agendas
        const agendasSnap = await getDocs(query(collection(db, "agendas"), orderBy("startTime", "asc")));
        if (!cancelled) setAgendas(agendasSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // fetch musicians
        const musiciansSnap = await getDocs(collection(db, "musicians"));
        if (!cancelled) setMusicians(musiciansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // fetch experiences
        const experiencesSnap = await getDocs(collection(db, "experiences"));
        if (!cancelled) setExperiences(experiencesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        if (!cancelled) setLoading(false);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);
  

  /* ================= IMAGE HANDLING (LOCAL) ================= */
  // compressImage: compresses a File to a JPEG data URL under maxBytes (approx)
  const compressImage = (file, maxBytes = 400 * 1024) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          let quality = 0.9;

          const tryCompress = () => {
            canvas.width = width;
            canvas.height = height;
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            const base64 = (dataUrl.split(",")[1] || "");
            const approxBytes = Math.ceil((base64.length * 3) / 4);
            if (approxBytes <= maxBytes || quality <= 0.2) {
              resolve(dataUrl);
            } else {
              // reduce quality first, then dimensions
              if (quality > 0.5) {
                quality = Math.max(0.2, quality - 0.1);
              } else {
                width = Math.max(100, Math.floor(width * 0.9));
                height = Math.max(100, Math.floor(height * 0.9));
              }
              // try again
              setTimeout(tryCompress, 0);
            }
          };

          tryCompress();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setImageFile(file);

    try {
      const compressed = await compressImage(file, 400 * 1024);
      setImagePreview(compressed);
      setImageUrl(compressed);
    } catch (err) {
      console.error("Image compression failed:", err);
      alert("Failed to process image. Try a different file.");
    }
  };

  const handleMusicianImageChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      const compressed = await compressImage(file, 400 * 1024);
      setMusicianImagePreview(compressed);
      setNewMusician({ ...newMusician, imageUrl: compressed });
    } catch (err) {
      console.error("Musician image compression failed:", err);
      alert("Failed to process musician image. Try a different file.");
    }
  };

  const handleExperienceImageChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      const compressed = await compressImage(file, 400 * 1024);
      setExperienceImagePreview(compressed);
      setNewExperience({ ...newExperience, imageUrl: compressed });
    } catch (err) {
      console.error("Experience image compression failed:", err);
      alert("Failed to process experience image. Try a different file.");
    }
  };

  /* ================= ADD / UPDATE EVENT ================= */
  const handleAddEvent = async (e) => {
    e.preventDefault();
    console.debug("handleAddEvent: submit clicked", { editingEventId, imageFile });
    setSavingEvent(true);
    try {
      // Keep image as local data URL (base64) - no Firebase Storage upload
      const finalImageUrl = imageUrl || "";

      // If image is a base64 data URL, ensure it's not too large for Firestore
      if (finalImageUrl && finalImageUrl.startsWith && finalImageUrl.startsWith("data:")) {
        const parts = finalImageUrl.split(",");
        const base64 = parts[1] || "";
        const approxBytes = Math.ceil((base64.length * 3) / 4);
        // Firestore document max size ~1 MiB; use a conservative limit (400 KB)
        const MAX_BYTES = 400 * 1024;
        if (approxBytes > MAX_BYTES) {
          setSavingEvent(false);
          alert("Image too large to store in Firestore. Choose a smaller image (under 400KB) or enable Storage.");
          return;
        }
      }

      const eventData = {
        ...newEvent,
        imageUrl: finalImageUrl,
      };

      if (editingEventId) {
        await updateDoc(doc(db, "events", editingEventId), eventData);
        alert("Event updated successfully!");
      } else {
        await addDoc(collection(db, "events"), {
          ...eventData,
          createdAt: serverTimestamp(),
        });
        alert("Event added successfully!");
      }

      setNewEvent({
        name: "",
        date: "",
        time: "",
        venue: "",
        description: "",
      });
      setImagePreview(null);
      setImageFile(null);
      setImageUrl("");
      setEditingEventId(null);

      fetchData();
    } catch (err) {
      console.error("Failed to save event:", err);
      alert("Failed to save event: " + (err?.message || err));
    } finally {
      setSavingEvent(false);
    }
  };

  /* ================= EDIT EVENT ================= */
  const handleEdit = async (event) => {
    setNewEvent({
      name: event.name,
      date: event.date,
      time: event.time,
      venue: event.venue,
      description: event.description,
    });
    setEditingEventId(event.id);

    try {
      if (event.imageUrl) {
        if (event.imageUrl.startsWith && (event.imageUrl.startsWith("http") || event.imageUrl.startsWith("data:"))) {
          setImageUrl(event.imageUrl);
          setImagePreview(event.imageUrl);
        } else {
          setImageUrl("");
          setImagePreview(null);
        }
      } else {
        setImageUrl("");
        setImagePreview(null);
      }
    } catch (e) {
      console.error("Error preparing image for edit:", e);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ================= DELETE EVENT ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    await deleteDoc(doc(db, "events", id));
    fetchData();
  };

  /* ================= ADD / UPDATE AGENDA ================= */
  const handleAddAgenda = async (e) => {
    e.preventDefault();
    try {
      if (editingAgendaId) {
        await updateDoc(doc(db, "agendas", editingAgendaId), {
          ...newAgenda,
        });
        alert("Agenda updated successfully!");
      } else {
        await addDoc(collection(db, "agendas"), {
          ...newAgenda,
          createdAt: serverTimestamp(),
        });
        alert("Agenda added successfully!");
      }

      setNewAgenda({
        eventId: "",
        title: "",
        speaker: "",
        startTime: "",
        endTime: "",
        location: "",
        description: "",
      });
      setEditingAgendaId(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to save agenda");
    }
  };

  const handleEditAgenda = (agenda) => {
    setNewAgenda({
      eventId: agenda.eventId || "",
      title: agenda.title || "",
      speaker: agenda.speaker || "",
      startTime: agenda.startTime || "",
      endTime: agenda.endTime || "",
      location: agenda.location || "",
      description: agenda.description || "",
    });
    setEditingAgendaId(agenda.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteAgenda = async (id) => {
    if (!window.confirm("Delete this agenda item?")) return;
    await deleteDoc(doc(db, "agendas", id));
    fetchData();
  };

  /* ================= ADD / UPDATE MUSICIAN ================= */
  const handleAddMusician = async (e) => {
    e.preventDefault();
    setSavingMusician(true);
    try {
      if (editingMusicianId) {
        await updateDoc(doc(db, "musicians", editingMusicianId), {
          name: newMusician.name,
          genre: newMusician.genre,
          bio: newMusician.bio,
          imageUrl: newMusician.imageUrl,
        });
        alert("Musician updated successfully!");
      } else {
        await addDoc(collection(db, "musicians"), {
          name: newMusician.name,
          genre: newMusician.genre,
          bio: newMusician.bio,
          imageUrl: newMusician.imageUrl,
          createdAt: serverTimestamp(),
        });
        alert("Musician added successfully!");
      }

      setNewMusician({
        name: "",
        genre: "",
        bio: "",
        imageUrl: "",
      });
      setMusicianImagePreview(null);
      setEditingMusicianId(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to save musician");
    } finally {
      setSavingMusician(false);
    }
  };

  const handleEditMusician = (musician) => {
    setNewMusician({
      name: musician.name || "",
      genre: musician.genre || "",
      bio: musician.bio || "",
      imageUrl: musician.imageUrl || "",
    });
    setMusicianImagePreview(musician.imageUrl || null);
    setEditingMusicianId(musician.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteMusician = async (id) => {
    if (!window.confirm("Delete this musician?")) return;
    await deleteDoc(doc(db, "musicians", id));
    fetchData();
  };

  /* ================= ADD / UPDATE EXPERIENCE ================= */
  const handleAddExperience = async (e) => {
    e.preventDefault();
    setSavingExperience(true);
    try {
      if (editingExperienceId) {
        await updateDoc(doc(db, "experiences", editingExperienceId), {
          title: newExperience.title,
          description: newExperience.description,
          icon: newExperience.icon,
          imageUrl: newExperience.imageUrl || "",
        });
        alert("Experience updated successfully!");
      } else {
        await addDoc(collection(db, "experiences"), {
          title: newExperience.title,
          description: newExperience.description,
          icon: newExperience.icon,
          imageUrl: newExperience.imageUrl || "",
          createdAt: serverTimestamp(),
        });
        alert("Experience added successfully!");
      }

      setNewExperience({
        title: "",
        description: "",
        icon: "",
        imageUrl: "",
      });
      setExperienceImagePreview(null);
      setEditingExperienceId(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to save experience");
    } finally {
      setSavingExperience(false);
    }
  };

  const handleEditExperience = (experience) => {
    setNewExperience({
      title: experience.title || "",
      description: experience.description || "",
      icon: experience.icon || "",
      imageUrl: experience.imageUrl || "",
    });
    setExperienceImagePreview(experience.imageUrl || null);
    setEditingExperienceId(experience.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm("Delete this experience?")) return;
    await deleteDoc(doc(db, "experiences", id));
    fetchData();
  };

  if (loading) return <p className={styles.page}>Loading dashboard...</p>;

  return (
    <div className={styles.pageWrapper}>
      <AdminSidebar onNavigate={handleNavigate} />
      <div className={styles.mainContent}>
        <AdminHeader />
        <div className={styles.page}>

      {/* ================= METRICS ================= */}
      <div className={styles.metrics}>
        <div className={styles.metricCard}>
          <p>Total Events</p>
          <h3>{events.length}</h3>
        </div>
        <div className={styles.metricCard}>
          <p>Total Musicians</p>
          <h3>{musicians.length}</h3>
        </div>
        <div className={styles.metricCard}>
          <p>Total Attendees</p>
          <h3>{attendees.length}</h3>
        </div>
      </div>
      <section id="verify-ticket">
        <VerifyTicket />
      </section>
       


      {/* ================= ADD EVENT ================= */}
      <section id="add-event" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>
          {editingEventId ? "Edit Event" : "Add New Event"}
        </h3>

        <form className={styles.form} onSubmit={handleAddEvent}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Event Name</label>
              <input
                type="text"
                value={newEvent.name}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, name: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Date</label>
              <input
                type="date"
                value={newEvent.date}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, date: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Time</label>
              <input
                type="time"
                value={newEvent.time}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, time: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Venue</label>
              <input
                type="text"
                value={newEvent.venue}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, venue: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Event Image (select local file)</label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxHeight: "240px",
                    objectFit: "cover",
                    marginTop: "10px",
                    borderRadius: "12px",
                  }}
                />
              )}
            </div>

            <div className={styles.formGroupFull}>
              <label>Description</label>
              <textarea
                value={newEvent.description}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, description: e.target.value })
                }
              />
            </div>
          </div>

          <button className={styles.primaryBtn} type="submit" disabled={savingEvent}>
            {savingEvent ? "Saving..." : editingEventId ? "Update Event" : "Add Event"}
          </button>
          {editingEventId && (
            <button
              className={styles.primaryBtn}
              type="button"
              onClick={() => {
                setEditingEventId(null);
                setNewEvent({
                  name: "",
                  date: "",
                  time: "",
                  venue: "",
                  description: "",
                });
                setImagePreview(null);
                setImageUrl("");
              }}
              style={{ marginLeft: "10px", backgroundColor: "#6b7280" }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* ================= ADD MUSICIAN ================= */}
      <section id="add-musician" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>
          {editingMusicianId ? "Edit Musician" : "Add New Musician"}
        </h3>

        <form className={styles.form} onSubmit={handleAddMusician}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Musician Name</label>
              <input
                type="text"
                value={newMusician.name}
                onChange={(e) =>
                  setNewMusician({ ...newMusician, name: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Genre / Style</label>
              <input
                type="text"
                value={newMusician.genre}
                onChange={(e) =>
                  setNewMusician({ ...newMusician, genre: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Bio</label>
              <textarea
                value={newMusician.bio}
                onChange={(e) =>
                  setNewMusician({ ...newMusician, bio: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Musician Image (select local file)</label>
              <input type="file" accept="image/*" onChange={handleMusicianImageChange} />
              {musicianImagePreview && (
                <img
                  src={musicianImagePreview}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxHeight: "240px",
                    objectFit: "cover",
                    marginTop: "10px",
                    borderRadius: "12px",
                  }}
                />
              )}
            </div>
          </div>

          <button className={styles.primaryBtn} type="submit" disabled={savingMusician}>
            {savingMusician ? "Saving..." : editingMusicianId ? "Update Musician" : "Add Musician"}
          </button>
          {editingMusicianId && (
            <button
              className={styles.primaryBtn}
              type="button"
              onClick={() => {
                setEditingMusicianId(null);
                setNewMusician({
                  name: "",
                  genre: "",
                  bio: "",
                  imageUrl: "",
                });
                setMusicianImagePreview(null);
              }}
              style={{ marginLeft: "10px", backgroundColor: "#6b7280" }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* ================= ADD EXPERIENCE ================= */}
      <section id="add-experience" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>
          {editingExperienceId ? "Edit Experience" : "Add New Experience"}
        </h3>

        <form className={styles.form} onSubmit={handleAddExperience}>
          <div className={styles.formGrid}>
            <div className={styles.formGroupFull}>
              <label>Experience Title</label>
              <input
                type="text"
                value={newExperience.title}
                onChange={(e) =>
                  setNewExperience({ ...newExperience, title: e.target.value })
                }
                placeholder="e.g., Live Music Performance"
                required
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Icon (emoji or text)</label>
              <input
                type="text"
                value={newExperience.icon}
                onChange={(e) =>
                  setNewExperience({ ...newExperience, icon: e.target.value })
                }
                placeholder="e.g., 🎵 or 🎤"
                maxLength="5"
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Description</label>
              <textarea
                value={newExperience.description}
                onChange={(e) =>
                  setNewExperience({ ...newExperience, description: e.target.value })
                }
                placeholder="Describe what attendees will experience..."
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Image (optional)</label>
              <input type="file" accept="image/*" onChange={handleExperienceImageChange} />
              {experienceImagePreview && (
                <div style={{ marginTop: 8 }}>
                  <img src={experienceImagePreview} alt="preview" style={{ maxWidth: 200, maxHeight: 120 }} />
                </div>
              )}
            </div>
          </div>

          <button className={styles.primaryBtn} type="submit" disabled={savingExperience}>
            {savingExperience ? "Saving..." : editingExperienceId ? "Update Experience" : "Add Experience"}
          </button>
          {editingExperienceId && (
            <button
              className={styles.primaryBtn}
              type="button"
              onClick={() => {
                setEditingExperienceId(null);
                setNewExperience({
                  title: "",
                  description: "",
                  icon: "",
                  imageUrl: "",
                });
                setExperienceImagePreview(null);
              }}
              style={{ marginLeft: "10px", backgroundColor: "#6b7280" }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* ================= ADD AGENDA ================= */}
      <section id="add-agenda" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>Add Agenda</h3>

        <form className={styles.form} onSubmit={handleAddAgenda}>
          <div className={styles.formGrid}>
            <div className={styles.formGroupFull}>
              <label>Select Event</label>
              <select
                value={newAgenda.eventId}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, eventId: e.target.value })
                }
                required
              >
                <option value="">Select Event</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Agenda Title</label>
              <input
                type="text"
                value={newAgenda.title}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, title: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Speaker / Artist</label>
              <input
                type="text"
                value={newAgenda.speaker}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, speaker: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Start Time</label>
              <input
                type="time"
                value={newAgenda.startTime}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, startTime: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>End Time</label>
              <input
                type="time"
                value={newAgenda.endTime}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, endTime: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Location</label>
              <input
                type="text"
                value={newAgenda.location}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, location: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroupFull}>
              <label>Description</label>
              <textarea
                value={newAgenda.description}
                onChange={(e) =>
                  setNewAgenda({ ...newAgenda, description: e.target.value })
                }
              />
            </div>
          </div>

          <button className={styles.primaryBtn} type="submit">
            {editingAgendaId ? "Update Agenda" : "Add Agenda"}
          </button>
          {editingAgendaId && (
            <button
              className={styles.primaryBtn}
              type="button"
              onClick={() => {
                setEditingAgendaId(null);
                setNewAgenda({
                  eventId: "",
                  title: "",
                  speaker: "",
                  startTime: "",
                  endTime: "",
                  location: "",
                  description: "",
                });
              }}
              style={{ marginLeft: "10px", backgroundColor: "#6b7280" }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      {/* ================= EVENTS TABLE ================= */}
      <section id="events-table" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>All Events</h3>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Venue</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event.id}>
                <td>{event.name}</td>
                <td>{event.date}</td>
                <td>{event.venue}</td>
                <td>
                  <button
                    className={styles.viewBtn}
                    onClick={() => handleEdit(event)}
                  >
                    Edit
                  </button>{" "}
                  <button
                    className={styles.viewBtn}
                    onClick={() => handleDelete(event.id)}
                  >
                    Delete
                  </button>{" "}
                  <Link to={`/event/${event.id}`}>
                    <button className={styles.viewBtn}>View</button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* ================= MUSICIANS TABLE ================= */}
      <section id="musicians-table" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>All Musicians</h3>

        {musicians.length === 0 ? (
          <p className={styles.empty}>No musicians yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Genre</th>
                <th>Bio</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {musicians.map(musician => (
                <tr key={musician.id}>
                  <td>{musician.name}</td>
                  <td>{musician.genre}</td>
                  <td>{musician.bio?.substring(0, 50)}...</td>
                  <td>
                    <button className={styles.viewBtn} onClick={() => handleEditMusician(musician)}>Edit</button>{" "}
                    <button className={styles.viewBtn} onClick={() => handleDeleteMusician(musician.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ================= EXPERIENCES TABLE ================= */}
      <section id="experiences-table" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>All Experiences</h3>

        {experiences.length === 0 ? (
          <p className={styles.empty}>No experiences yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Icon</th>
                <th>Title</th>
                <th>Description</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {experiences.map(exp => (
                <tr key={exp.id}>
                  <td>
                    {exp.imageUrl ? (
                      <img src={exp.imageUrl} alt={exp.title} style={{ width: 48, height: 48, objectFit: "cover" }} />
                    ) : (
                      exp.icon
                    )}
                  </td>
                  <td>{exp.title}</td>
                  <td>{exp.description?.substring(0, 50)}...</td>
                  <td>
                    <button className={styles.viewBtn} onClick={() => handleEditExperience(exp)}>Edit</button>{" "}
                    <button className={styles.viewBtn} onClick={() => handleDeleteExperience(exp.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* ================= AGENDAS TABLE ================= */}
      <section id="agendas-table" className={styles.adminSection}>
        <h3 className={styles.sectionTitle}>All Agendas</h3>

        {agendas.length === 0 ? (
          <p className={styles.empty}>No agenda items yet.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Event</th>
                <th>Time</th>
                <th>Speaker</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {agendas.map(item => {
                const eventName = events.find(ev => ev.id === item.eventId)?.name || "(deleted event)";
                return (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{eventName}</td>
                    <td>{item.startTime} — {item.endTime}</td>
                    <td>{item.speaker || "—"}</td>
                    <td>
                      <button className={styles.viewBtn} onClick={() => handleEditAgenda(item)}>Edit</button>{" "}
                      <button className={styles.viewBtn} onClick={() => handleDeleteAgenda(item.id)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

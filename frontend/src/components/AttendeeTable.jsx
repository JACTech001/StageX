import styles from "../styles/AdminDashboard.module.css";

const AttendeeTable = ({ attendees, onToggleCheckIn }) => (
  <div className={styles.tableWrapper}>
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Ticket ID</th>
          <th>Tier</th>
          <th>Registration Date</th>
          <th>Check-In</th>
        </tr>
      </thead>
      <tbody>
        {attendees.map((a) => (
          <tr key={a.id} className="hover:bg-gray-50">
            <td>{a.userName || a.event?.name}</td>
            <td>{a.ticketCode}</td>
            <td>{a.ticketType}</td>
            <td>
              {a.createdAt?.toDate
                ? a.createdAt.toDate().toLocaleDateString()
                : "-"}
            </td>
            <td>
              <input
                type="checkbox"
                checked={a.used || false}
                onChange={() => onToggleCheckIn(a.id, a.used)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default AttendeeTable;

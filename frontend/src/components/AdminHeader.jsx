import styles from "./AdminHeader.module.css";

const AdminHeader = () => {
  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.title}>
          <h2>Admin Dashboard</h2>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;

import { UserButton } from "@clerk/clerk-react";
import Navbar from "../components/Navbar";


const Dashboard = () => {
  return (
    <>
   
    <main style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>
      <p>Welcome to your CodeGate dashboard.</p>

      <UserButton afterSignOutUrl="/" />
    </main>
    </>
  );
};

export default Dashboard;

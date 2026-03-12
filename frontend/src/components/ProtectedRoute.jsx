// ProtectedRoute.jsx
import { SignedIn, SignedOut, RedirectToSignIn, useUser } from "@clerk/clerk-react";

/**
 * ProtectedRoute
 * 
 * @param {ReactNode} children - Component to render if user passes checks
 * @param {boolean} adminOnly - If true, only users with role 'admin' can access
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useUser();

  // Check admin role if adminOnly
  if (adminOnly) {
    // If user is signed in but not admin, show nothing or redirect to home
    if (user && user.publicMetadata.role !== "admin") {
      return <p style={{ padding: "2rem", textAlign: "center" }}>Access Denied. Admins Only.</p>;
      // OR redirect to home: <Navigate to="/" />;
    }
  }

  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
};

export default ProtectedRoute;

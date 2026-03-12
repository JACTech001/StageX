import { SignUp } from "@clerk/clerk-react";
import styles from "./Sign.module.css";

const SignUpPage = () => {
  return (
    <main className={styles.authPage}>
      <SignUp
        path="/sign-up"
        routing="path"
        signInUrl="/sign-in"
        redirectUrl="/"
      />
    </main>
  );
};

export default SignUpPage;

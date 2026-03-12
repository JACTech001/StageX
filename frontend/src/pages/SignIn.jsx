import { SignIn } from "@clerk/clerk-react";
import styles from "./Sign.module.css";

const SignInPage = () => {
  return (
    <main className={styles.authPage}>
      <SignIn
        path="/sign-in"
        routing="path"
        signUpUrl="/sign-up"
        redirectUrl="/"
      />
    </main>
  );
};

export default SignInPage;

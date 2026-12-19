"use client";

// The sign-in page, and what it says when Google or the admin refused
import { useState } from "react";
import { callApi } from "../../components/call-api";
import { GoogleLogo } from "./google-logo";
import styles from "./login-screen.module.css";

// The ?error= better-auth comes back with. Any other one gets OTHER.
const PROBLEMS: Record<string, string> = {
  denied: "That Google account isn't allowed in here. Use the owner's account.",
  access_denied: "You cancelled the Google sign-in.",
};
const OTHER = "The sign-in didn't finish. Please try again.";

export function LoginScreen({ error }: { error?: string }) {
  const [problem, setProblem] = useState(error && (Object.hasOwn(PROBLEMS, error) ? PROBLEMS[error] : OTHER));
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setProblem("");
    const answer = await callApi<{ url: string }>("/api/auth/sign-in/social", { provider: "google", callbackURL: "/" });
    if (!answer.hasError) return window.location.assign(answer.data.url);
    setProblem(answer.error.message);
    setBusy(false);
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1>Admin</h1>
        <p>Sign in to run peyyala.com.</p>
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
        <button type="button" onClick={signIn} disabled={busy}>
          <GoogleLogo />
          {busy ? "Opening Google…" : "Sign in with Google"}
        </button>
      </div>
    </main>
  );
}

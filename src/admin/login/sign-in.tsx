"use client";

// The sign-in page, and its wrong-account state ("?error=denied").
// Google sign-in comes in step 6 (docs/plans/admin/00-overview.md); until
// then the button goes straight to the dashboard.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GoogleLogo } from "../components/icon";
import { SITE_ADDRESS } from "../options";

export function SignInCard({ denied }: { denied: boolean }) {
  return (
    <main className="login">
      <div className="card login-card">
        <div className="logo-row">
          <div className="mark" aria-hidden="true">JP</div>Peyyala<span className="chip ink">Admin</span>
        </div>
        <h1>Admin sign in</h1>
        <p className="sub">For the site owner only.</p>
        {denied && (
          <p className="alert" role="alert">That Google account isn&apos;t allowed. Sign in with the site owner&apos;s account.</p>
        )}
        <Link className="btn google" href="/admin">
          <GoogleLogo />
          Continue with Google
        </Link>
        <Link className="link back" href={SITE_ADDRESS}>Back to peyyala.com</Link>
      </div>
    </main>
  );
}

export function SignIn() {
  const denied = useSearchParams().get("error") === "denied";
  return <SignInCard denied={denied} />;
}

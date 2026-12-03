import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn, SignInCard } from "@/admin/login/sign-in";

export const metadata: Metadata = { title: "Sign in" };

// The only admin page open without signing in. "?error=denied" shows the
// wrong-account message; it's read in the browser, so the page stays static.
export default function LoginPage() {
  return (
    <Suspense fallback={<SignInCard denied={false} />}>
      <SignIn />
    </Suspense>
  );
}

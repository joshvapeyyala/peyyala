import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/backend/lib/session";
import { LoginScreen } from "@/frontend/features/login/login-screen";

export const metadata: Metadata = { title: "Sign in" };

// Waits for the session check, so someone signed in never sees this page
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getAdmin()) redirect("/");
  const { error } = await searchParams;
  return <LoginScreen error={[error].flat()[0]} />;
}

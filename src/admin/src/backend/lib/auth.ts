// Google sign-in, through better-auth. Only ADMIN_EMAIL gets in.
import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "@peyyala/db/peyyala/schema/auth";
import { db } from "./db";
import { env } from "./env";

const DAY = 60 * 60 * 24;

export const isAdmin = (user: { email?: string | null }) => user.email?.toLowerCase() === env.adminEmail();

const create = () =>
  betterAuth({
    baseURL: env.authUrl(),
    secret: env.authSecret(),
    database: drizzleAdapter(db(), { provider: "pg", schema }),
    socialProviders: {
      google: {
        clientId: env.googleClientId(),
        clientSecret: env.googleClientSecret(),
        // Always ask which account: otherwise Google reuses the wrong one
        // after "that account isn't allowed"
        prompt: "select_account",
      },
    },
    user: {
      // Runs before anything is saved, on a first sign-in and every later one
      validateUserInfo: ({ user }) => (user.emailVerified && isAdmin(user) ? undefined : { error: "denied" }),
    },
    session: {
      // 30 days, renewed at most once a day while in use
      expiresIn: 30 * DAY,
      updateAge: DAY,
      // "Signed in on" must work on an old session too
      freshAge: 0,
    },
    account: { encryptOAuthTokens: true },
    // Failed sign-ins come back here with ?error=
    onAPIError: { errorURL: `${env.authUrl()}/login` },
    telemetry: { enabled: false },
  });

let auth: ReturnType<typeof create> | undefined;
/** Made when first used, so the build needs no secrets */
export const getAuth = () => (auth ??= create());

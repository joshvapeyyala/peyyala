// The admin's settings, read and checked once. No other file in this portal
// reads process.env (next.config.ts sets BUILD_COMMIT).
import "server-only";

/** Read when first used, not at the top, so the build needs no secrets */
const required = (name: string) => () => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set. See src/admin/.env.example.`);
  return value;
};

const adminEmail = required("ADMIN_EMAIL");

export const env = {
  databaseUrl: required("DATABASE_URL"),
  /** Signs the session cookies */
  authSecret: required("BETTER_AUTH_SECRET"),
  /** The admin's own address, no slash at the end */
  authUrl: required("BETTER_AUTH_URL"),
  googleClientId: required("GOOGLE_CLIENT_ID"),
  googleClientSecret: required("GOOGLE_CLIENT_SECRET"),
  /** Lower-cased, the way better-auth stores emails */
  adminEmail: () => adminEmail().toLowerCase(),
  /** The commit this build was made from */
  buildCommit: process.env.BUILD_COMMIT ?? "unknown",
};

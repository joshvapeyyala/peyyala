// Every sign-in call the admin answers. better-auth does the work; this hands
// it the call and puts its answer in our one response structure. A call that
// isn't in CALLS doesn't exist, whatever else better-auth could do.
import "server-only";
import { z } from "zod";
import { crashed, failure, respond, success } from "@peyyala/api/response";
import { getAuth, isAdmin } from "./auth";

type Session = { token: string; userAgent?: string | null; ipAddress?: string | null; createdAt: string; expiresAt: string };
type Call = {
  /** Works without being signed in */
  open?: true;
  /** What it accepts. Anything else in the body is dropped. */
  body?: z.ZodType;
  /** The body's token must be one of your devices: better-auth says nothing if it isn't */
  device?: true;
  message?: string;
  /** Picks what to send back from better-auth's answer. Left out: nothing. */
  data?: (answer: never, current: string | undefined) => object;
};

const CALLS: Record<string, Call> = {
  "POST sign-in/social": {
    open: true,
    body: z.object({ provider: z.literal("google"), callbackURL: z.literal("/") }),
    data: ({ url }: { url: string }) => ({ url }),
  },
  // Google sends the browser here, so it always answers with a redirect
  "GET callback/google": { open: true },
  "POST sign-out": { message: "Signed out" },
  "GET get-session": {
    data: ({ user, session }: { user: { name: string; email: string; image?: string | null }; session: Session }) => ({
      user: { name: user.name, email: user.email, image: user.image ?? null },
      session: { expiresAt: session.expiresAt },
    }),
  },
  "GET list-sessions": {
    data: (sessions: Session[], current) => ({
      sessions: sessions
        .map(({ token, userAgent, ipAddress, createdAt, expiresAt }) => ({ token, userAgent, ipAddress, createdAt, expiresAt, current: token === current }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }),
  },
  "POST revoke-session": { body: z.object({ token: z.string().min(1) }), device: true, message: "Device signed out" },
  "POST revoke-other-sessions": { message: "Other devices signed out" },
};

export async function answerAuthCall(request: Request): Promise<Response> {
  try {
    const path = new URL(request.url).pathname.replace(/^\/api\/auth\//, "");
    const call = CALLS[`${request.method} ${path}`];
    if (!call) return respond(failure(404, "Not found"));

    let current: string | undefined;
    if (!call.open) {
      const found = await getAuth().api.getSession({ headers: request.headers, query: { disableRefresh: true } });
      if (!found || !isAdmin(found.user)) return respond(failure(401, "Please sign in"));
      current = found.session.token;
    }

    let body: string | undefined;
    if (call.body) {
      const checked = call.body.safeParse(await request.json().catch(() => null));
      if (!checked.success) return respond(failure(400, "That request isn't valid"));
      if (call.device) {
        const { token } = checked.data as { token: string };
        const sessions = await getAuth().api.listSessions({ headers: request.headers });
        if (!sessions.some((session) => session.token === token)) return respond(failure(404, "Session not found"));
      }
      body = JSON.stringify(checked.data);
    }
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    const answer = await getAuth().handler(new Request(request.url, { method: request.method, headers, body }));

    // Redirects and their cookies go through untouched
    if (answer.status >= 300 && answer.status < 400) return answer;
    // So do the cookies of every other answer
    const cookies = new Headers(answer.headers.getSetCookie().map((cookie): [string, string] => ["Set-Cookie", cookie]));
    const said = await answer.json().catch(() => null);
    if (answer.status >= 500) return respond(crashed(said ?? `better-auth answered ${answer.status}`), cookies);
    if (!answer.ok) return respond(failure(answer.status, said?.message ?? "That didn't work"), cookies);
    return respond(success(call.data?.(said as never, current) ?? {}, call.message), cookies);
  } catch (error) {
    return respond(crashed(error));
  }
}

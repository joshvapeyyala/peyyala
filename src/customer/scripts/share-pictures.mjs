// Draws each template's sharing picture: what WhatsApp or LinkedIn show when
// someone shares peyyala.com. It's the template's own hero, laid out as a card
// by one set of rules, so a new template gets a matching picture as well.
//
//   pnpm dev                       (leave it running)
//   pnpm share-pictures            every template
//   pnpm share-pictures volt       only this one
//
// Look at the pictures before committing them: templates/<id>/share.png.
// Run it again when a hero, its fonts or its colours change.
import { execFile } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { defaultTemplate, templateIds, templatePreviewPath } from "@peyyala/lists/templates";

const SITE = process.env.SITE_URL ?? "http://localhost:3000";
const WORDS = { name: "Joshva Peyyala", lead: "Designed, built and put online,\nready for people to use.", address: "peyyala.com" };
const SIZE = { width: 1200, height: 630 };
/** The heading shrinks until both its lines fit the left side */
const HEADING = { width: 660, largest: 94, smallest: 40 };

const CHROMES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const css = `
  * { animation: none !important; transition: none !important }
  html, body { overflow: hidden !important; width: ${SIZE.width}px; height: ${SIZE.height}px }
  .top, main > :not(.hero), footer, .hero :is(.ctas, .facts, .mini, .legend, .hint, .spark) { display: none !important }
  .hero { display: flex; align-items: center; width: ${SIZE.width}px; height: ${SIZE.height}px !important; min-height: 0 !important; padding: 0 !important }
  .hero .wrap { width: 100%; max-width: none !important; padding: 0 30px 0 72px !important; grid-template-columns: minmax(0, 1fr) 400px !important; gap: 20px !important }
  .hero .logo { gap: 16px; font-size: 32px }
  .hero .logo i { width: 60px; height: 60px; border-radius: 21px; font-size: 24px }
  .hero h1 { display: inline-block; margin-top: 34px !important; white-space: nowrap }
  .hero .lead { margin-top: 24px !important; font-size: 28px !important; line-height: 1.4 !important; white-space: pre-line }
  .hero .btn { margin-top: 32px; min-height: 58px !important; padding: 0 26px !important; font-size: 24px !important; text-transform: none !important; letter-spacing: 0 !important }
  .hero .iso { height: 560px !important; padding: 0 !important }
  .hero .scene { translate: 0 44px }`;

// Runs in the page: the header's logo takes the greeting's place, the button shows the address
function layOut(words, heading) {
  const find = (selector) => document.querySelector(selector);
  const logo = find(".top .logo");
  const lead = find(".hero .lead");
  const button = find(".hero .btn");
  logo.lastChild.textContent = words.name;
  find(".hero .hello").replaceWith(logo);
  lead.textContent = words.lead;
  button.textContent = words.address;
  lead.after(button);
  document.fonts.ready.then(() => {
    const title = find(".hero h1");
    let size = heading.largest;
    do title.style.fontSize = `${size}px`;
    while (title.getBoundingClientRect().width > heading.width && --size > heading.smallest);
  });
}

const script = `(${layOut})(${JSON.stringify(WORDS)}, ${JSON.stringify(HEADING)})`;
const pictureOf = (id) => fileURLToPath(new URL(`../src/frontend/templates/${id}/share.png`, import.meta.url));

const chrome = CHROMES.find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome wasn't found. Give its path in CHROME_PATH.");
const asked = process.argv.slice(2);
const unknown = asked.filter((id) => !templateIds.includes(id));
if (unknown.length) throw new Error(`Not a template: ${unknown.join(", ")}. There are ${templateIds.join(", ")}.`);
const ids = asked.length ? asked : templateIds;

// A new template imports its picture before there is one, and the site doesn't
// build without it: lend it the default's until its own is drawn
for (const id of ids) if (!existsSync(pictureOf(id))) copyFileSync(pictureOf(defaultTemplate), pictureOf(id));

// The site, with the card's rules added to its pages and its own scripts left out
const server = createServer(async (request, response) => {
  try {
    const answer = await fetch(SITE + request.url);
    const type = answer.headers.get("content-type") ?? "";
    let body = Buffer.from(await answer.arrayBuffer());
    if (type.includes("text/html")) {
      const page = body.toString().replace(/<script[\s\S]*?<\/script>/g, "");
      body = Buffer.from(page.replace("</body>", () => `<style>${css}</style><script>${script}</script></body>`));
    }
    response.writeHead(answer.status, { "Content-Type": type });
    response.end(body);
  } catch {
    response.writeHead(502).end();
  }
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

try {
  for (const id of ids) {
    const page = await fetch(SITE + templatePreviewPath(id)).catch(() => null);
    if (!page?.ok) throw new Error(`${SITE}${templatePreviewPath(id)} doesn't open. Is "pnpm dev" running?`);
    const profile = mkdtempSync(join(tmpdir(), "share-picture-"));
    try {
      await promisify(execFile)(
        chrome,
        [
          "--headless=new",
          "--disable-gpu",
          "--hide-scrollbars",
          "--force-device-scale-factor=1",
          "--virtual-time-budget=8000",
          `--window-size=${SIZE.width},${SIZE.height}`,
          `--user-data-dir=${profile}`,
          `--screenshot=${pictureOf(id)}`,
          `http://127.0.0.1:${server.address().port}${templatePreviewPath(id)}`,
        ],
        { timeout: 60_000 },
      );
    } finally {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
    console.log(`Drew ${id}: ${pictureOf(id)}`);
  }
} finally {
  server.close();
}

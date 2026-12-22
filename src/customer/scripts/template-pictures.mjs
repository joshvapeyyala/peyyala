// Draws each template's own pictures, from the template itself, so a new
// template gets matching ones as well:
// - share.png: what WhatsApp or LinkedIn show when someone shares peyyala.com.
//   It's the template's hero, laid out as a card by one set of rules.
// - icon.png: the browser tab's icon, the badge from the template's header.
// - apple-icon.png: the same without round corners, as phones round them.
//
//   pnpm dev                          (leave it running)
//   pnpm template-pictures            every template
//   pnpm template-pictures volt       only this one
//
// Look at the pictures before committing them: they're in templates/<id>.
// Run it again when a template's hero, badge, fonts or colours change.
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
const ICON = 512;
/** The heading shrinks until both its lines fit the left side */
const HEADING = { width: 660, largest: 94, smallest: 40 };

const CHROMES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const shareCss = `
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

// Runs in the page: the header's badge fills it. The letters are drawn by
// their own edges, as centring them as text leaves them a little off.
function drawBadge(size, corner) {
  const badge = document.querySelector(".top .logo i");
  const { backgroundColor, color, fontStyle, fontWeight, fontFamily } = getComputedStyle(badge);
  const letters = badge.textContent;
  // The page is hidden, so the browser only loads the font when asked
  document.fonts.load(`${fontStyle} ${fontWeight} ${size}px ${fontFamily}`, letters).then(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const draw = canvas.getContext("2d");
    draw.fillStyle = backgroundColor;
    draw.beginPath();
    draw.roundRect(0, 0, size, size, size * corner);
    draw.fill();
    const measure = (fontSize) => {
      draw.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
      draw.letterSpacing = `${-0.05 * fontSize}px`;
      const box = draw.measureText(letters);
      return { left: box.actualBoundingBoxLeft, right: box.actualBoundingBoxRight, up: box.actualBoundingBoxAscent, down: box.actualBoundingBoxDescent };
    };
    // As wide as they can be with some room around them: a tab shows this at 16px
    const trial = measure(size);
    const box = measure((size * 0.76 * size) / (trial.left + trial.right));
    draw.fillStyle = color;
    draw.fillText(letters, (size + box.left - box.right) / 2, (size + box.up - box.down) / 2);
    document.body.append(canvas);
  });
}

const iconCss = "html, body { margin: 0; overflow: hidden !important; background: transparent !important } body::before, body::after, body > :not(canvas) { display: none !important } canvas { display: block }";
const call = (run, ...values) => `(${run})(${values.map((value) => JSON.stringify(value)).join(", ")})`;

/** file: in the template's folder · css and script: added to its page */
const PICTURES = [
  { file: "share.png", ...SIZE, css: shareCss, script: call(layOut, WORDS, HEADING) },
  { file: "icon.png", width: ICON, height: ICON, css: iconCss, script: call(drawBadge, ICON, 0.225) },
  { file: "apple-icon.png", width: ICON, height: ICON, css: iconCss, script: call(drawBadge, ICON, 0) },
];

const pathOf = (id, { file }) => fileURLToPath(new URL(`../src/frontend/templates/${id}/${file}`, import.meta.url));

const chrome = CHROMES.find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome wasn't found. Give its path in CHROME_PATH.");
const asked = process.argv.slice(2);
const unknown = asked.filter((id) => !templateIds.includes(id));
if (unknown.length) throw new Error(`Not a template: ${unknown.join(", ")}. There are ${templateIds.join(", ")}.`);
const ids = asked.length ? asked : templateIds;

// A new template imports its pictures before there are any, and the site doesn't
// build without them: lend it the default's until its own are drawn
for (const id of ids) {
  for (const picture of PICTURES) {
    if (!existsSync(pathOf(id, picture))) copyFileSync(pathOf(defaultTemplate, picture), pathOf(id, picture));
  }
}

// The site at /<file name>/…, with that picture's css and script in its pages
// instead of its own scripts. What the pages load comes from /_next as usual.
const server = createServer(async (request, response) => {
  try {
    const picture = PICTURES.find(({ file }) => request.url.startsWith(`/${file}/`));
    const answer = await fetch(SITE + (picture ? request.url.slice(picture.file.length + 1) : request.url));
    const type = answer.headers.get("content-type") ?? "";
    let body = Buffer.from(await answer.arrayBuffer());
    if (picture) {
      const page = body.toString().replace(/<script[\s\S]*?<\/script>/g, "");
      body = Buffer.from(page.replace("</body>", () => `<style>${picture.css}</style><script>${picture.script}</script></body>`));
    }
    response.writeHead(answer.status, { "Content-Type": type });
    response.end(body);
  } catch {
    response.writeHead(502).end();
  }
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

async function take(id, picture) {
  const profile = mkdtempSync(join(tmpdir(), "template-picture-"));
  try {
    await promisify(execFile)(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--default-background-color=00000000",
        "--virtual-time-budget=8000",
        `--window-size=${picture.width},${picture.height}`,
        `--user-data-dir=${profile}`,
        `--screenshot=${pathOf(id, picture)}`,
        `http://127.0.0.1:${server.address().port}/${picture.file}${templatePreviewPath(id)}`,
      ],
      { timeout: 60_000 },
    );
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

try {
  for (const id of ids) {
    const page = await fetch(SITE + templatePreviewPath(id)).catch(() => null);
    if (!page?.ok) throw new Error(`${SITE}${templatePreviewPath(id)} doesn't open. Is "pnpm dev" running?`);
    await Promise.all(PICTURES.map((picture) => take(id, picture)));
    console.log(`Drew ${id}: ${PICTURES.map(({ file }) => file).join(", ")}`);
  }
} finally {
  server.close();
}

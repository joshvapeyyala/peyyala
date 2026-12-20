// The Notebook's sample content, from the design: for trying it out on a laptop
// (pnpm db:sample). Short ids here stand for real ones; sample.ts swaps them.

export const focus = "Get every product off the AWS Free plan before 3 Jan, then finish the mail checks.";

export const categories = [
  { id: "domains", shelf: "Infrastructure", name: "Domains & DNS", icon: "globe" },
  { id: "server", shelf: "Infrastructure", name: "Server", icon: "server" },
  { id: "data", shelf: "Infrastructure", name: "Database & backups", icon: "db" },
  { id: "auth", shelf: "Mail", name: "Authentication", icon: "check" },
  { id: "sending", shelf: "Mail", name: "Sending", icon: "mail" },
  { id: "inbox", shelf: "Mail", name: "Inbox & receiving", icon: "log" },
];

export const topics = [
  { id: "dns", category: "domains", name: "DNS", oneLine: "The internet's address book: names to addresses, plus mail and ownership records." },
  { id: "mx", category: "inbox", name: "MX records", oneLine: "Tell other mail servers where to deliver email for a domain." },
  { id: "spf", category: "auth", name: "SPF", oneLine: "A list of servers allowed to send mail for a domain." },
  { id: "dkim", category: "auth", name: "DKIM", oneLine: "A signature on every email proving which domain sent it, unchanged." },
  { id: "dmarc", category: "auth", name: "DMARC", oneLine: "Tells receivers what to do with mail that fails SPF and DKIM, and sends you reports." },
  { id: "mail-from", category: "auth", name: "Custom MAIL FROM", oneLine: "Your own bounce domain, so SPF lines up for DMARC." },
  { id: "ses", category: "sending", name: "Amazon SES", oneLine: "Amazon's email service: sends and receives all of peyyala's mail." },
  { id: "spam-rate", category: "sending", name: "Bounces & spam rate", oneLine: "The two numbers that decide whether mail reaches the inbox." },
  { id: "dnssec", category: "domains", name: "DNSSEC", oneLine: "Signs DNS answers so nobody can forge them on the way." },
  { id: "lightsail", category: "server", name: "Lightsail", oneLine: "AWS's simple fixed-price server: one box for all the apps and the database." },
  { id: "caddy", category: "server", name: "Caddy", oneLine: "The web server in front of every app, with HTTPS done for you." },
  { id: "postgres", category: "data", name: "PostgreSQL", oneLine: "The database: one Postgres 18 server, one database per app." },
  { id: "backups", category: "data", name: "Backups", oneLine: "Nightly copies of every database, kept off the server." },
];

type Todo = {
  id: string;
  no: number;
  title: string;
  category: string;
  source: string;
  urgency: "urgent" | "soon" | "whenever";
  state: "open" | "done" | "snoozed";
  position?: number;
  started?: boolean;
  note?: string;
  why?: string;
  steps?: string[];
  needs?: string[];
  topics?: string[];
  dueOn?: string;
  notBefore?: string;
  snoozedUntil?: string;
  doneOn?: string;
};

export const todos: Todo[] = [
  { id: "ln-dmarc", no: 9, title: "Add a DMARC record for Lineage", category: "auth", source: "Mail checks", urgency: "urgent", state: "open", position: 1, started: true, note: "Gmail is putting its invites in spam.", why: "Gmail requires DMARC for senders like Lineage. Without it, invites keep landing in spam and relatives never join.", steps: ["Open peyyala.com in Cloudflare → DNS.", "Add TXT _dmarc.lineage with v=DMARC1; p=none; rua=mailto:dmarc@peyyala.com", "Check Mail → Reputation tomorrow for the first report."], topics: ["dmarc", "dns"] },
  { id: "ec2-gone", no: 10, title: "Delete the old EC2 and RDS", category: "server", source: "Infra checks", urgency: "urgent", state: "open", note: "The AWS Free plan ends on 3 Jan 2027; anything left starts billing.", steps: ["Take a final RDS snapshot and copy it to S3.", "Confirm every app answers from shared-1.", "Terminate the EC2 instance and delete the RDS database, then release its IP."], needs: ["restore"], topics: ["lightsail"], dueOn: "2027-01-03" },
  { id: "overdue", no: 11, title: "Answer the conversations past their reply time", category: "inbox", source: "Mail checks", urgency: "soon", state: "open", position: 3, note: "Onefold sales (2 days), CareDeck and Xpensefy support." },
  { id: "ln-bounce", no: 12, title: "Check addresses on Lineage's invite form", category: "sending", source: "Mail checks", urgency: "soon", state: "open", position: 4, note: "2.9% of invites bounce: old or mistyped addresses.", steps: ["Check the address format and domain as it's typed.", "Ask the inviter to confirm addresses at common typo domains (gmial.com).", "Stop retrying addresses that hard-bounced."], topics: ["spam-rate"] },
  { id: "xp-unsub", no: 13, title: "Xpensefy: add one-click unsubscribe", category: "sending", source: "Mail checks", urgency: "soon", state: "open", position: 5, note: "On the monthly summary. Gmail and Yahoo expect it.", steps: ["Add List-Unsubscribe and List-Unsubscribe-Post headers.", "Handle the POST by turning off the summary for that user.", "Send a test to Gmail and check the Unsubscribe link shows."], topics: ["spam-rate"] },
  { id: "restore", no: 14, title: "Test a restore from last night's backup", category: "data", source: "Infra checks", urgency: "soon", state: "open", position: 2, note: "A backup you've never restored isn't a backup yet.", steps: ["Download last night's dump of one database from S3.", "Restore it into a scratch database on shared-1.", "Count rows in a few tables, note how long it took, drop the scratch database."], topics: ["backups", "postgres"] },
  { id: "cd-dmarc", no: 15, title: "CareDeck: tighten DMARC to quarantine", category: "auth", source: "Mail checks", urgency: "soon", state: "open", position: 6, note: "Reports have been clean for 4 weeks.", topics: ["dmarc"] },
  { id: "bn-setup", no: 16, title: "Set up Bytenote's mail", category: "auth", source: "Mail checks", urgency: "whenever", state: "open", position: 7, note: "Not live yet. Do it before the first users.", topics: ["dns", "spf", "dkim", "dmarc"] },
  { id: "xp-dmarc", no: 17, title: "Xpensefy: tighten DMARC to quarantine", category: "auth", source: "Mail checks", urgency: "whenever", state: "open", note: "Clean for 3 weeks. Give it one more.", topics: ["dmarc"], notBefore: "2026-12-13" },
  { id: "dnssec", no: 18, title: "Turn on DNSSEC for peyyala.com", category: "domains", source: "Mail checks", urgency: "whenever", state: "snoozed", note: "Two clicks at Cloudflare, then one DS record at the registrar.", topics: ["dnssec"], snoozedUntil: "2026-12-14" },
  { id: "cd-move", no: 19, title: "Move CareDeck to caredeck.peyyala.com", category: "domains", source: "You", urgency: "whenever", state: "open", position: 8, note: "Keep caredeck.in redirecting until Dec 2027.", topics: ["dns"] },
  { id: "mx-ses", no: 6, title: "Move MX from Brevo to SES", category: "inbox", source: "Mail checks", urgency: "soon", state: "done", topics: ["mx", "ses"], doneOn: "2026-12-02" },
  { id: "dkim", no: 5, title: "Sign all mail with 2048-bit DKIM", category: "auth", source: "Mail checks", urgency: "soon", state: "done", topics: ["dkim"], doneOn: "2026-11-28" },
  { id: "pq", no: 4, title: "peyyala.com: DMARC to quarantine", category: "auth", source: "Mail checks", urgency: "whenever", state: "done", topics: ["dmarc"], doneOn: "2026-11-14" },
  { id: "spf", no: 3, title: "Line up SPF with a custom MAIL FROM", category: "auth", source: "Mail checks", urgency: "soon", state: "done", topics: ["mail-from", "spf"], doneOn: "2026-11-03" },
  { id: "host", no: 8, title: "Choose where every project runs after the Free plan", category: "server", source: "Infra checks", urgency: "urgent", state: "done", topics: ["lightsail", "postgres"], doneOn: "2026-12-06" },
  { id: "subdom", no: 7, title: "Put the products on peyyala.com subdomains", category: "domains", source: "You", urgency: "soon", state: "done", topics: ["dns"], doneOn: "2026-12-05" },
  { id: "caddy", no: 2, title: "Put Caddy in front of every app", category: "server", source: "Infra checks", urgency: "soon", state: "done", topics: ["caddy"], doneOn: "2026-10-28" },
  { id: "backups", no: 1, title: "Back up every database every night", category: "data", source: "Infra checks", urgency: "urgent", state: "done", topics: ["backups", "postgres"], doneOn: "2026-10-20" },
];

export const logEntries = [
  { day: "2026-12-07", title: "Started Lineage's DMARC at p=none", category: "auth", todo: "ln-dmarc", topics: ["dmarc", "dns"], what: "Added a DMARC record for lineage.peyyala.com with p=none, sending reports to the admin inbox. Not finished: it moves to quarantine once the reports are clean.", why: "p=none doesn't change delivery, it only starts the reports. They show every service sending as Lineage, so nothing of ours gets caught when we tighten it.", instead: "Going straight to quarantine (our own invites could land in spam before we know every sender)." },
  { day: "2026-12-06", title: "Put every project on one Lightsail server", category: "server", todo: "host", topics: ["lightsail", "postgres"], what: "Chose one 2 GB Lightsail server, shared-1, for all apps, with Postgres 18 on the same machine. The old EC2 and RDS will be deleted.", why: "The AWS Free plan ends on 3 Jan 2027. After that EC2 + RDS would cost far more for the same small traffic. One fixed-price server is cheaper and simpler to look after.", instead: "Keeping EC2 + RDS (billed by the hour after the free plan). A server per product (more cost, more to maintain)." },
  { day: "2026-12-05", title: "Move products onto peyyala.com subdomains", category: "domains", todo: "subdom", topics: ["dns"], what: "Xpensefy, CareDeck and Lineage move to xpensefy., caredeck. and lineage.peyyala.com. caredeck.in stays for about a year and redirects.", why: "One zone to manage, one place for every mail record, fewer domains to renew, and the products read as part of peyyala.com.", instead: "A separate domain per product (more renewals, more DNS to keep in step)." },
  { day: "2026-12-02", title: "Moved incoming mail from Brevo to SES", category: "inbox", todo: "mx-ses", topics: ["mx", "ses"], what: "Pointed the MX records at Amazon SES. SES saves each message to S3 and the admin Inbox reads it from there.", why: "Sending was already on SES, so receiving there too puts all mail in one AWS account and one admin, at almost no extra cost.", instead: "Staying on Brevo for incoming mail (two services to watch, two places to look)." },
  { day: "2026-11-28", title: "Signed all mail with 2048-bit DKIM", category: "auth", todo: "dkim", topics: ["dkim"], what: "Switched every product's SES Easy DKIM to 2048-bit keys.", why: "1024-bit keys are considered weak now. 2048 is the recommended minimum and SES supports it for free.", instead: "Our own DKIM keys (we'd have to store and rotate them ourselves)." },
  { day: "2026-11-14", title: "peyyala.com DMARC to quarantine", category: "auth", todo: "pq", topics: ["dmarc"], what: "Changed _dmarc.peyyala.com from p=none to p=quarantine.", why: "Four weeks of reports showed every real sender passing, so anything failing now can only be forged.", instead: "Going straight to p=reject (riskier while products are still being set up)." },
  { day: "2026-11-03", title: "Lined up SPF with a custom MAIL FROM", category: "auth", todo: "spf", topics: ["mail-from", "spf", "dmarc"], what: "Set bounce.<product>.peyyala.com as each product's MAIL FROM, with its MX and SPF records.", why: "With SES's default bounce domain, SPF passed for amazonses.com and didn't count towards DMARC.", instead: "Relying on DKIM alone for DMARC (one way to pass instead of two)." },
  { day: "2026-10-28", title: "Caddy in front of every app", category: "server", todo: "caddy", topics: ["caddy"], what: "One Caddy server routes each domain to its app's port and handles HTTPS.", why: "Automatic certificates and a short config; adding a product is three lines.", instead: "Nginx with certbot (more config, and renewals to keep an eye on)." },
  { day: "2026-10-20", title: "Nightly database backups to S3", category: "data", todo: "backups", topics: ["backups", "postgres"], what: "pg_dump of each database every night, copied to S3 and kept for 30 days.", why: "Everything is on one server; losing its disk would lose every product's data.", instead: "Only Lightsail snapshots (whole-disk copies; harder to restore one database)." },
];

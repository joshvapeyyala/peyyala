"use client";

// The dashboard: visitors, the site at a glance (each setting with
// "Change"), the inbox, and the projects and services the site shows.
import Link from "next/link";
import { site } from "@/customer/src/frontend/content/site";
import type { JobEntry } from "@/customer/src/frontend/content/types";
import { templates } from "@/shared/lists/templates";
import { Avatar, Chip, Count } from "../components/bits";
import { SITE_ADDRESS, STATUSES, availabilityById } from "../options";
import { unreadCount, useAdmin } from "../state/admin-store";
import { VisitorsCard } from "./visitors-card";

/** "My status": the current job, from the site's experience timeline */
const job = site.about.timeline.find((t): t is JobEntry => t.kind === "job" && !!t.current);
const myStatus = job && { role: job.place.split(" · ")[0], place: job.title, since: job.when.split(" – ")[0] };

const projects = site.work.apps;
const services = site.services.services;

export function Dashboard({ buildCommit }: { buildCommit: string }) {
  const { settings, conversations, actions } = useAdmin();
  const availability = availabilityById(settings.availability.id);
  const liveTemplate = templates.find((t) => t.id === settings.liveTemplate)!;
  const unread = unreadCount(conversations);
  const latest = conversations.filter((c) => !c.archived && !c.spam).slice(0, 3);
  const notSpam = conversations.filter((c) => !c.spam);

  const rows: { id: string; label: string; value: React.ReactNode; change?: string; link?: { href: string; label: string; external?: boolean } }[] = [
    { id: "site", label: "Site", value: <Chip tone="success" dot>Online</Chip> },
    { id: "address", label: "Address", value: "peyyala.com", link: { href: SITE_ADDRESS, label: "Open", external: true } },
    { id: "template", label: "Template", value: liveTemplate.label, change: "tpl" },
    { id: "availability", label: "Availability", value: <Chip tone={availability.tone} dot>{availability.label}</Chip>, change: "avail" },
    {
      id: "status", label: "My status",
      value: myStatus ? <>{myStatus.role} at <b>{myStatus.place}</b> <Chip tone="subtle">Since {myStatus.since}</Chip></> : "—",
    },
    { id: "email", label: "Email", value: settings.mail.address, change: "mail" },
    { id: "version", label: "Version", value: <code>{buildCommit}</code> },
  ];

  return (
    <div className="scroll">
      <main className="content">
        <div className="page-h">
          <h1>Dashboard</h1>
          <p>Welcome back, {site.person.firstName}. Here&apos;s peyyala.com right now.</p>
        </div>

        <div className="dash">
          <VisitorsCard />

          <section className="card">
            <div className="card-h"><div><h2>Site</h2><p>What visitors get today.</p></div></div>
            <dl className="rows">
              {rows.map((row) => (
                <div className="row" key={row.id}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                  {row.change ? (
                    <Link className="link" href={`/admin/settings#${row.change}`}>Change</Link>
                  ) : row.link ? (
                    <a className="link" href={row.link.href} target="_blank" rel="noopener">{row.link.label}</a>
                  ) : (
                    <span />
                  )}
                </div>
              ))}
            </dl>
          </section>

          <section className="card">
            <div className="card-h">
              <div><h2>Inbox <Count n={unread} /></h2><p>Latest messages from the form and email.</p></div>
              <Link className="link" href="/admin/inbox">Open inbox</Link>
            </div>
            <div className="tally">
              {STATUSES.map((s) => (
                <Chip key={s.id} tone={s.tone}><b>{notSpam.filter((c) => c.status === s.id).length}</b> {s.label}</Chip>
              ))}
            </div>
            <div>
              {latest.map((c) => {
                const last = c.msgs[c.msgs.length - 1];
                return (
                  <Link key={c.id} className={c.unread ? "mini unread" : "mini"} href="/admin/inbox" onClick={() => actions.openConversation(c.id)}>
                    <Avatar name={c.name} color={c.color} />
                    <div><b>{c.name}</b><span>{last.text}</span></div>
                    <time>{last.time}</time>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <div><h2>Projects</h2><p>The apps in “My apps” on the site.</p></div>
              <a className="link" href="/#work" target="_blank" rel="noopener">View on site</a>
            </div>
            {projects.map((p) => (
              <div className="item" key={p.id}>
                <span className="emo" aria-hidden="true">{p.emoji}</span>
                <div>
                  <b>{p.name}<Chip tone="success" dot>Live</Chip></b>
                  <p>{p.category} · {p.link.href.replace(/^https?:\/\//, "")}</p>
                </div>
                <a className="link" href={p.link.href} target="_blank" rel="noopener">Open</a>
              </div>
            ))}
          </section>

          <section className="card">
            <div className="card-h">
              <div><h2>Services</h2><p>What you offer in “Work with me”.</p></div>
              <a className="link" href="/#services" target="_blank" rel="noopener">View on site</a>
            </div>
            {services.map((s) => (
              <div className="item" key={s.id}>
                <span className="emo" aria-hidden="true">{s.emoji}</span>
                <div><b>{s.title}</b><p>{s.text}</p></div>
                <span />
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}

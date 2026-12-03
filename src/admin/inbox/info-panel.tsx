"use client";

// The sender's profile panel: who they are, status, details, files, every
// conversation with them, private notes and actions. Emails show fewer
// details than form messages (an email carries no location, device or source).
import { useEffect, useState } from "react";
import { Avatar, Chip } from "../components/bits";
import { Icon } from "../components/icon";
import { useNow } from "../components/use-now";
import { STATUSES, VIA, statusById, topicOf } from "../options";
import { useAdmin } from "../state/admin-store";
import type { Conversation, StatusId } from "../types";
import { FileChip, theirTime, waiting } from "./helpers";

type Props = { c: Conversation; onOpen: (id: string) => void; onCompose: (to: string) => void; onClosed: () => void };

export function InfoPanel({ c, onOpen, onCompose, onClosed }: Props) {
  const { conversations, settings, actions } = useAdmin();
  const now = useNow();
  const status = statusById(c.status);
  const wait = waiting(c);
  const files = c.msgs.flatMap((m) => m.atts ?? []);
  const isForm = c.via === "form";
  const firstName = c.name.split(" ")[0];
  const threads = conversations.filter((t) => t.email.toLowerCase() === c.email.toLowerCase() && !t.spam);
  const zone = now && (c.tz || c.offset != null) ? theirTime(now, c.tz, c.offset) : null;

  const details: { label: string; value: React.ReactNode; note?: string; wait?: boolean }[] = [
    { label: "First message", value: c.firstSeen },
    { label: "Came via", value: isForm ? "Contact form" : "Email", note: isForm ? undefined : `to ${settings.mail.sendAddress}` },
    ...(isForm ? [{ label: "Approx. location", value: c.location, note: "From their IP. The city may be off." }] : []),
    ...(c.tz || c.offset != null ? [{ label: "Their time", value: zone?.time ?? "…", note: zone?.note }] : []),
    ...(isForm ? [{ label: "Found you via", value: c.source, note: `${c.template} template` }] : []),
    ...(isForm ? [{ label: "Device", value: c.device }] : []),
    ...(c.timeline ? [{ label: "Timeline", value: c.timeline }] : []),
    ...(c.spam ? [] : [{ label: "Waiting on you", value: wait.text, wait: wait.wait }]),
  ];

  function changeStatus(id: StatusId) {
    actions.setStatus(c.id, id);
    actions.showToast(`Status set to ${statusById(id).label}.`);
  }

  function askDelete() {
    actions.ask({
      title: "Delete this conversation?",
      body: `All messages with ${c.name} will be removed for good. This can't be undone.`,
      ok: "Delete",
      action: () => { actions.remove(c.id); onClosed(); },
    });
  }

  async function copyEmail() {
    try { await navigator.clipboard.writeText(c.email); } catch { /* shown anyway */ }
    actions.showToast("Email copied.");
  }

  return (
    <>
      <div className="who">
        <Avatar name={c.name} color={c.color} className="big" />
        <h3>{c.name}</h3>
        <p className="em">
          <span>{c.email}</span>
          <button className="copy" type="button" title="Copy email" aria-label="Copy email" onClick={copyEmail}><Icon name="copy" /></button>
        </p>
        <div className="tags">
          <Chip tone={topicOf(c.topic).tone}>{topicOf(c.topic).label}</Chip>
          <select className={`status ${status.tone}`} aria-label="Status" value={c.status} onChange={(e) => changeStatus(e.target.value as StatusId)}>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <h4>Details</h4>
      <dl>
        {details.map((d) => (
          <div key={d.label} style={{ display: "contents" }}>
            <dt>{d.label}</dt>
            <dd className={d.wait ? "wait" : undefined}>{d.value}{d.note && <small>{d.note}</small>}</dd>
          </div>
        ))}
      </dl>

      {files.length > 0 && (
        <>
          <h4>Files ({files.length})</h4>
          <div className="atts" style={{ margin: 0 }}>
            {files.map((f) => <FileChip key={f.name} file={f} onDownload={() => actions.showToast(`Downloads ${f.name}.`)} />)}
          </div>
        </>
      )}

      {threads.length > 1 && (
        <>
          <h4>Conversations with {firstName} ({threads.length})</h4>
          <div className="threads">
            {threads.map((t) => {
              const ts = statusById(t.status);
              return (
                <button key={t.id} type="button" aria-current={t.id === c.id} onClick={() => onOpen(t.id)}>
                  <b>{t.subject}</b>
                  <small>{VIA[t.via].label} · {t.firstSeen}{t.archived ? " · Archived" : ""}</small>
                  <Chip tone={ts.tone}>{ts.label}</Chip>
                </button>
              );
            })}
          </div>
        </>
      )}

      <h4>Private notes</h4>
      <Note key={c.id} id={c.id} initial={c.note} />

      <h4>Actions</h4>
      <div className="acts">
        {!c.spam && (
          <>
            <button className="btn sm" type="button" onClick={() => onCompose(c.email)}>New email to {firstName}</button>
            <a className="btn sm" href={`mailto:${c.email}?subject=${encodeURIComponent(`Re: ${c.subject}`)}`}>Reply from my email app</a>
            <button className="btn sm" type="button" onClick={() => { actions.archive(c.id); if (!c.archived) onClosed(); }}>{c.archived ? "Move to inbox" : "Archive"}</button>
            <button className="btn sm" type="button" onClick={() => { actions.setSpam(c.id, true); onClosed(); }}>Report spam</button>
          </>
        )}
        <button className="btn sm danger" type="button" onClick={askDelete}>{c.spam ? "Delete forever" : "Delete conversation"}</button>
      </div>
    </>
  );
}

/** Notes save themselves a moment after you stop typing */
function Note({ id, initial }: { id: string; initial: string }) {
  const { actions } = useAdmin();
  const { setNote } = actions;
  const [text, setText] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => {
    if (text === initial) return;
    const timer = setTimeout(() => { setNote(id, text); setState("saved"); }, 600);
    return () => clearTimeout(timer);
  }, [text, initial, id, setNote]);

  return (
    <>
      <textarea
        className="note"
        placeholder="Only you see this. Budget, deadline, next step…"
        value={text}
        onChange={(e) => { setText(e.target.value); setState("saving"); }}
      />
      <p className="note-hint">{state === "saving" ? "Saving…" : state === "saved" ? "Saved" : "Saved automatically"}</p>
    </>
  );
}

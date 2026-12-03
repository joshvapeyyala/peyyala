"use client";

// The Inbox, laid out like design 17: conversation list (folders, search),
// the open conversation with a reply box, and the sender's profile panel.
// On phones the list and the conversation take turns, with a back button.
import { useEffect, useRef, useState } from "react";
import { Avatar, Count } from "../components/bits";
import { Icon, SendArrow, Star } from "../components/icon";
import { FOLDERS, VIA, topicOf } from "../options";
import { unreadCount, useAdmin } from "../state/admin-store";
import type { Attachment, Conversation } from "../types";
import { ComposeDialog } from "./compose-dialog";
import { FileChip, fmtSize, lastMsg } from "./helpers";
import { InfoPanel } from "./info-panel";

export function Inbox() {
  const { conversations, folder, openId, actions } = useAdmin();
  const [query, setQuery] = useState("");
  const [reading, setReading] = useState(false);
  const [composeTo, setComposeTo] = useState<string | null>(null);

  const open = conversations.find((c) => c.id === openId) ?? null;
  const test = FOLDERS.find((f) => f.id === folder)!;
  const q = query.trim().toLowerCase();
  const list = conversations.filter((c) =>
    test.test(c) && (!q || `${c.name} ${c.email} ${c.subject} ${c.msgs.map((m) => m.text).join(" ")}`.toLowerCase().includes(q)),
  );
  const groups = [
    { label: "Unread", items: list.filter((c) => c.unread) },
    { label: "Earlier", items: list.filter((c) => !c.unread) },
  ].filter((g) => g.items.length);

  function openConvo(id: string) {
    actions.openConversation(id);
    setReading(true);
  }

  return (
    <div className="inbox-wrap">
      <div className={reading ? "card inbox reading" : "card inbox"}>
        <section className="ib-list" aria-label="Conversations">
          <div className="ib-h">
            <h2>Inbox</h2>
            <Count n={unreadCount(conversations)} />
            <button className="btn sm primary" type="button" onClick={() => setComposeTo("")}>
              <Icon name="pen" size={15} strokeWidth={2.2} />New
            </button>
          </div>
          <label className="search">
            <Icon name="search" />
            <input type="search" placeholder="Search name, subject or message" aria-label="Search messages" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div className="tabs" role="group" aria-label="Filter">
            {FOLDERS.map((f) => (
              <button key={f.id} type="button" aria-pressed={f.id === folder} onClick={() => actions.setFolder(f.id)}>{f.label}</button>
            ))}
          </div>
          <div className="convos">
            {list.length ? groups.map((g) => (
              <div key={g.label}>
                <p className="grp">{g.label}</p>
                {g.items.map((c) => <Row key={c.id} c={c} current={c.id === openId} onOpen={() => openConvo(c.id)} />)}
              </div>
            )) : (
              <p className="empty">{q ? `No messages match “${query.trim()}”.` : test.empty}</p>
            )}
          </div>
        </section>

        <section className="ib-thread" aria-label="Conversation" style={{ visibility: open ? "visible" : "hidden" }}>
          {open && <Thread key={open.id} c={open} onBack={() => setReading(false)} />}
        </section>

        <aside className="ib-info" aria-label="Sender">
          {open && <InfoPanel c={open} onOpen={openConvo} onCompose={setComposeTo} onClosed={() => setReading(false)} />}
        </aside>
      </div>

      <ComposeDialog to={composeTo} onClose={() => setComposeTo(null)} onSent={() => setReading(true)} />
    </div>
  );
}

function Row({ c, current, onOpen }: { c: Conversation; current: boolean; onOpen: () => void }) {
  const m = lastMsg(c);
  return (
    <button className={c.unread ? "cv unread" : "cv"} type="button" aria-current={current} onClick={onOpen}>
      <Avatar name={c.name} color={c.color} />
      <span>
        <span className="nm">
          {c.name}
          {c.msgs.length > 1 && <span className="n">{c.msgs.length}</span>}
          <Icon name={VIA[c.via].icon} className="src" label={VIA[c.via].label} />
          {c.starred && <Star />}
        </span>
        <span className="sj">{c.subject}</span>
        <span className="pv">{m.from === "me" ? "You: " : ""}{m.text}</span>
      </span>
      <span className="meta">
        <span>{m.time}</span>
        {c.unread && <Count n={c.msgs.filter((x) => x.from === "them").length} />}
      </span>
    </button>
  );
}

function Thread({ c, onBack }: { c: Conversation; onBack: () => void }) {
  const { settings, actions } = useAdmin();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [openQuotes, setOpenQuotes] = useState<Record<number, boolean>>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const msgs = useRef<HTMLDivElement>(null);
  const topic = c.topic ? topicOf(c.topic).label : VIA[c.via].label;

  // Start at the newest message, and follow new ones
  useEffect(() => {
    msgs.current?.scrollTo({ top: msgs.current.scrollHeight });
  }, [c.msgs.length]);

  function send() {
    if (!text.trim()) return;
    actions.reply(c.id, text.trim(), files);
    setText("");
    setFiles([]);
    if (box.current) box.current.style.height = "auto";
  }

  return (
    <>
      <header className="th-h">
        <button className="icon-btn back keep" type="button" aria-label="Back to inbox" onClick={onBack}><Icon name="chevronLeft" /></button>
        <Avatar name={c.name} color={c.color} />
        <div className="t"><h3>{c.name}</h3><p>{c.email} · {topic}</p></div>
        <div className="acts">
          <button className="icon-btn keep" type="button" aria-label="Star" title="Star" aria-pressed={!!c.starred} onClick={() => actions.toggleStar(c.id)}><Star /></button>
          <button className="icon-btn" type="button" aria-label="Mark as unread" title="Mark as unread" onClick={() => { actions.markUnread(c.id); onBack(); }}><Icon name="mail" /></button>
          <button className="icon-btn keep" type="button" aria-label={c.archived ? "Move to inbox" : "Archive"} title={c.archived ? "Move to inbox" : "Archive"} onClick={() => { actions.archive(c.id); if (!c.archived) onBack(); }}><Icon name="archive" /></button>
        </div>
      </header>

      {c.spam && (
        <div className="spam-bar">
          <Icon name="warn" />
          <span>The mail filter marked this as spam. Links and images are blocked.</span>
          <button className="btn sm" type="button" onClick={() => actions.setSpam(c.id, false)}>Not spam</button>
        </div>
      )}
      <div className="subj"><span>{c.subject}</span><small>· {c.msgs.length} message{c.msgs.length > 1 ? "s" : ""}</small></div>

      <div className="msgs" aria-live="polite" ref={msgs}>
        {c.msgs.map((m, i) => {
          const next = c.msgs[i + 1];
          const prev = c.msgs[i - 1];
          const isLast = !next || next.from !== m.from || !!next.day;
          const gap = prev && prev.from !== m.from && !m.day;
          return (
            <div key={i} style={{ display: "contents" }}>
              {m.day && <p className="day">{m.day}</p>}
              <div className={`msg ${m.from === "me" ? "me" : "them"}${isLast ? " last" : ""}${gap ? " gap" : ""}`}>
                {m.from !== "me" && <Avatar name={c.name} color={c.color} />}
                {m.form ? (
                  <div className="bub form-card">
                    <div className="fc-h"><span>Sent from the {c.page}</span><span>{m.time}</span></div>
                    <div className="fc-b">
                      <dl>
                        <dt>Name</dt><dd>{c.name}</dd>
                        <dt>Email</dt><dd>{c.email}</dd>
                        <dt>Needs</dt><dd>{topicOf(c.topic).label}</dd>
                        <dt>Subject</dt><dd>{c.subject}</dd>
                      </dl>
                      <p>{m.text}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bub">
                    {m.text}
                    {m.quoted && (
                      <>
                        <br />
                        <button className="quoted-btn" type="button" title={openQuotes[i] ? "Hide quoted text" : "Show quoted text"} onClick={() => setOpenQuotes((o) => ({ ...o, [i]: !o[i] }))}>•••</button>
                        {openQuotes[i] && <div className="quoted">{m.quoted}</div>}
                      </>
                    )}
                    {m.atts && (
                      <div className="atts">
                        {m.atts.map((f) => <FileChip key={f.name} file={f} onDownload={() => actions.showToast(`Downloads ${f.name}.`)} />)}
                      </div>
                    )}
                    <time>{m.time}{m.via === "email" && m.from === "them" && c.via === "form" && <> · <em className="via">by email</em></>}</time>
                  </div>
                )}
              </div>
              {m.from === "me" && isLast && (m.status === "bounced"
                ? <p className="sent bounced">✕ Not delivered. {m.bounce} Check the address.</p>
                : <p className="sent">✓ Delivered to {c.email}</p>)}
            </div>
          );
        })}
      </div>

      {!c.spam && (
        <div className="comp">
          <p className="comp-h">From <b>{settings.mail.sendAddress}</b> to <b>{c.email}</b> · <span>Re: {c.subject}</span></p>
          {files.length > 0 && (
            <div className="comp-atts">
              {files.map((f, i) => <FileChip key={i} file={f} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />)}
            </div>
          )}
          <form autoComplete="off" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <button className="attach" type="button" aria-label="Attach files" title="Attach files" onClick={() => fileInput.current?.click()}>
              <Icon name="attach" />
            </button>
            <textarea
              ref={box}
              rows={1}
              placeholder="Write a reply…"
              aria-label="Reply"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
              }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            />
            <button className="send" aria-label="Send reply"><SendArrow /></button>
          </form>
          <p className="hint">Enter to send, Shift+Enter for a new line. Their reply comes back to this conversation.</p>
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              const picked = Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: fmtSize(f.size) }));
              setFiles((list) => [...list, ...picked]);
              e.target.value = "";
            }}
          />
        </div>
      )}
    </>
  );
}

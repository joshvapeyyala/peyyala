"use client";

// Email address: where people reach you and who your replies come from.
// Shows what each kind of address does before you save
// (docs/plans/admin/00-overview.md, "Settings rules").
import { useState } from "react";
import { Icon } from "../components/icon";
import { isOwnAddress, useAdmin } from "../state/admin-store";

const validEmail = (a: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(a);

type Effect = { warn?: boolean; text: React.ReactNode };

/** What an address does: "own" = on peyyala.com, "other" = Gmail or anything else */
const EFFECTS = {
  own: (a: string): Effect[] => [
    { text: "Shown in the site's “Say hi!” section" },
    { text: <>Your replies and new emails are sent from <b>{a}</b></> },
    { text: "Mail sent to it arrives in this Inbox" },
  ],
  other: (a: string, send: string): Effect[] => [
    { text: "Shown in the site's “Say hi!” section" },
    { text: "Contact-form messages still arrive in this Inbox" },
    { warn: true, text: <>Replies can&apos;t be sent from {a.split("@")[1]}. They go from <b>{send}</b> with replies directed to <b>{a}</b>, so people&apos;s answers land there, not here</> },
    { warn: true, text: `Mail sent straight to ${a} stays in that mailbox` },
  ],
};

export function EmailCard() {
  const { settings, actions } = useAdmin();
  const mail = settings.mail;
  const [address, setAddress] = useState(mail.address);
  const [name, setName] = useState(mail.name);

  const a = address.trim().toLowerCase();
  const valid = validEmail(a);
  const own = isOwnAddress(a);
  const send = own ? a : mail.sendAddress;
  const shownName = name.trim() || mail.name;
  const dirty = a !== mail.address || name.trim() !== mail.name;
  const message = !a ? "" : !valid ? "Enter a full email address, like name@gmail.com." : own ? "On peyyala.com, so everything comes to this Inbox." : "Not on peyyala.com. See what changes below.";

  const effects: Effect[] = valid ? (own ? EFFECTS.own(a) : EFFECTS.other(a, mail.sendAddress)) : [];
  mail.oldAddresses.filter(isOwnAddress).filter((o) => o !== a).forEach((o) => effects.push({ text: `Mail to ${o} still arrives in this Inbox` }));

  function save() {
    const changed = a !== mail.address;
    const apply = () => actions.saveMail(a, name.trim());
    if (!changed) return apply();
    actions.ask({
      title: `Change your email to ${a}?`,
      body: own
        ? `The site, your replies and new emails will use ${a}. Mail sent to ${mail.address} still arrives in your Inbox.`
        : `The site will show ${a}. Replies still go out from ${mail.sendAddress}, and people's answers will go to ${a} instead of this Inbox.`,
      ok: "Change email",
      action: apply,
    });
  }

  return (
    <section className="card" id="mail">
      <div className="card-h"><div><h2>Email address</h2><p>Where people reach you, and who your replies come from.</p></div></div>
      <div className="card-b">
        <div className="two">
          <label className="field">
            <span>Address</span>
            <input type="email" autoComplete="off" spellCheck={false} aria-describedby="mail-err" value={address} onChange={(e) => setAddress(e.target.value)} />
            <small id="mail-err" className={a && !valid ? "err" : undefined}>{message}</small>
          </label>
          <label className="field">
            <span>Name on your emails</span>
            <input autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
            <small>
              People see “<b>{shownName} &lt;{valid ? send : "…"}&gt;</b>”{valid && !own ? `, replying to ${a}` : ""}.
            </small>
          </label>
        </div>
        {effects.length > 0 && (
          <ul className="uses">
            {effects.map((e, i) => (
              <li key={i} className={e.warn ? "warn" : "ok"}>
                <Icon name={e.warn ? "warn" : "check"} strokeWidth={e.warn ? 2 : 2.2} />
                <span>{e.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="card-f">
        <button className="btn sm" type="button" disabled={!dirty} onClick={() => { setAddress(mail.address); setName(mail.name); }}>Discard</button>
        <button className="btn sm primary" type="button" disabled={!dirty || !valid || !name.trim()} onClick={save}>Save</button>
      </div>
    </section>
  );
}

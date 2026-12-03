"use client";

// Availability: Available / Limited / Not available, plus the wording shown
// at the top of the site. Nothing changes until Save.
import { useState } from "react";
import { AVAILABILITY, AVAILABILITY_MAX, availabilityById } from "../options";
import { useAdmin } from "../state/admin-store";

export function AvailabilityCard() {
  const { settings, actions } = useAdmin();
  const saved = settings.availability;
  const [draft, setDraft] = useState(saved);
  const dirty = draft.id !== saved.id || draft.text !== saved.text;

  return (
    <section className="card" id="avail">
      <div className="card-h">
        <div><h2>Availability</h2><p>Shown at the top of peyyala.com, so visitors know if you&apos;re taking work.</p></div>
      </div>
      <div className="card-b">
        <div className="opts" role="radiogroup" aria-label="Availability">
          {AVAILABILITY.map((a) => (
            <button key={a.id} className="opt" type="button" role="radio" aria-checked={a.id === draft.id} onClick={() => setDraft({ id: a.id, text: a.text })}>
              <i style={{ background: a.color }} />
              <span><b>{a.label}</b><small>{a.hint}</small></span>
            </button>
          ))}
        </div>
        <label className="field">
          <span>What the site says</span>
          <input maxLength={AVAILABILITY_MAX} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
          <small>{draft.text.length} / {AVAILABILITY_MAX}</small>
        </label>
        <div className="on-site">
          On the site
          <span className="pill"><i style={{ background: availabilityById(draft.id).color }} /><span>{draft.text || "…"}</span></span>
        </div>
      </div>
      <div className="card-f">
        <span className="saved">{dirty ? "Not saved yet" : "Live on the site"}</span>
        <button className="btn sm" type="button" disabled={!dirty} onClick={() => setDraft(saved)}>Discard</button>
        <button
          className="btn sm primary"
          type="button"
          disabled={!dirty || !draft.text.trim()}
          onClick={() => { const next = { ...draft, text: draft.text.trim() }; setDraft(next); actions.saveAvailability(next); }}
        >
          Save
        </button>
      </div>
    </section>
  );
}

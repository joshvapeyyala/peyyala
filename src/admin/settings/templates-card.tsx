"use client";

// Template: one card per template in shared/templates.ts (a new template
// appears here on its own), each with a live thumbnail, Preview and
// "Make live". Preview opens the full page, desktop or phone width.
import { useEffect, useRef, useState } from "react";
import { templatePreviewPath, templates, type TemplateId } from "@/shared/lists/templates";
import { Chip } from "../components/bits";
import { Icon } from "../components/icon";
import { SITE_ADDRESS } from "../options";
import { useAdmin } from "../state/admin-store";

const label = (id: TemplateId) => templates.find((t) => t.id === id)!.label;

/** A 1440px-wide page, shrunk to the card's width */
function Thumbnail({ id }: { id: TemplateId }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const sizer = new ResizeObserver(([entry]) => el.style.setProperty("--s", String(entry.contentRect.width / 1440)));
    sizer.observe(el);
    return () => sizer.disconnect();
  }, []);
  return (
    <div className="shot" ref={box}>
      <iframe src={SITE_ADDRESS + templatePreviewPath(id)} title={`${label(id)} template`} tabIndex={-1} loading="lazy" scrolling="no" aria-hidden="true" />
    </div>
  );
}

export function TemplatesCard() {
  const { settings, actions } = useAdmin();
  const live = settings.liveTemplate;
  const [previewing, setPreviewing] = useState<TemplateId | null>(null);

  function askSwitch(id: TemplateId) {
    actions.ask({
      title: `Make ${label(id)} live?`,
      body: `Visitors will see ${label(id)} instead of ${label(live)}. You can switch back any time.`,
      ok: "Make live",
      action: () => { setPreviewing(null); actions.makeLive(id, label(id)); },
    });
  }

  return (
    <section className="card" id="tpl">
      <div className="card-h"><div><h2>Template</h2><p>Choose how peyyala.com looks. The content is the same in every template.</p></div></div>
      <div className="tpls">
        {templates.map((t) => {
          const isLive = t.id === live;
          return (
            <article key={t.id} className={isLive ? "tpl is-live" : "tpl"}>
              <Thumbnail id={t.id} />
              <div className="tpl-body">
                <div>
                  <h3>{t.label}{isLive && <Chip tone="success" dot>Live</Chip>}</h3>
                  <p>{t.description}</p>
                </div>
                <div className="tpl-actions">
                  <button className="btn sm" type="button" onClick={() => setPreviewing(t.id)}>Preview</button>
                  {!isLive && <button className="btn sm primary" type="button" onClick={() => askSwitch(t.id)}>Make live</button>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {previewing && <Preview id={previewing} isLive={previewing === live} onClose={() => setPreviewing(null)} onMakeLive={() => askSwitch(previewing)} />}
    </section>
  );
}

const SIZES = [
  { id: "desktop", label: "Desktop" },
  { id: "phone", label: "Phone" },
] as const;

function Preview({ id, isLive, onClose, onMakeLive }: { id: TemplateId; isLive: boolean; onClose: () => void; onMakeLive: () => void }) {
  const [size, setSize] = useState<(typeof SIZES)[number]["id"]>("desktop");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="preview" role="dialog" aria-label={`${label(id)} preview`}>
      <div className="pv-bar">
        <button className="icon-btn" type="button" aria-label="Close preview" onClick={onClose} autoFocus>
          <Icon name="close" />
        </button>
        <span className="t">{label(id)} preview</span>
        <div className="seg" role="group" aria-label="Screen size">
          {SIZES.map((s) => (
            <button key={s.id} type="button" aria-pressed={size === s.id} onClick={() => setSize(s.id)}>{s.label}</button>
          ))}
        </div>
        {!isLive && <button className="btn primary" type="button" onClick={onMakeLive}>Make live</button>}
      </div>
      <div className={size === "phone" ? "pv-stage phone" : "pv-stage"}>
        <iframe title="Template preview" src={SITE_ADDRESS + templatePreviewPath(id)} />
      </div>
    </div>
  );
}

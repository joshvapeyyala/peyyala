"use client";

// New email: To, Subject, Message and files. Sending starts a new
// conversation. Open it with to="" (blank) or an address.
import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/icon";
import { useAdmin } from "../state/admin-store";
import type { Attachment } from "../types";
import { FileChip, fmtSize } from "./helpers";

type Props = { to: string | null; onClose: () => void; onSent: () => void };

export function ComposeDialog({ to, onClose, onSent }: Props) {
  const { settings, actions } = useAdmin();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Attachment[]>([]);

  useEffect(() => {
    const d = dialog.current!;
    if (to === null) {
      if (d.open) d.close();
      return;
    }
    form.current!.reset();
    (form.current!.elements.namedItem("to") as HTMLInputElement).value = to;
    if (!d.open) d.showModal();
    (form.current!.elements.namedItem(to ? "subject" : "to") as HTMLInputElement).focus();
  }, [to]);

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? "").trim();
    if (!value("to") || !value("subject") || !value("body")) return;
    actions.newEmail(value("to"), value("subject"), value("body"), files);
    setFiles([]);
    onClose();
    onSent();
  }

  return (
    <dialog ref={dialog} className="wide" onClose={onClose}>
      <form className="dlg" ref={form} autoComplete="off" onSubmit={send}>
        <h2>New email</h2>
        <p className="from-line">From <b>{settings.mail.sendAddress}</b></p>
        <label className="field"><span>To</span><input name="to" type="email" required placeholder="name@company.com" /></label>
        <label className="field"><span>Subject</span><input name="subject" required placeholder="What it's about" /></label>
        <label className="field"><span>Message</span><textarea name="body" rows={7} required /></label>
        {files.length > 0 && (
          <div className="comp-atts" style={{ padding: "10px 0 0" }}>
            {files.map((f, i) => <FileChip key={i} file={f} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />)}
          </div>
        )}
        <div className="dlg-actions" style={{ justifyContent: "space-between" }}>
          <button className="btn" type="button" onClick={() => fileInput.current?.click()}>
            <Icon name="attach" size={16} />Attach
          </button>
          <span style={{ display: "flex", gap: 8 }}>
            <button className="btn" type="button" onClick={onClose}>Cancel</button>
            <button className="btn primary" type="submit">Send</button>
          </span>
        </div>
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
      </form>
    </dialog>
  );
}

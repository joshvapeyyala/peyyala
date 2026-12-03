"use client";

// The toast (top right, with optional Undo) and the confirm dialog. Both are
// driven by the admin store, so any screen can call toast() or ask().
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "../state/admin-store";
import { Icon } from "./icon";

export function ToastHost() {
  const { toast, actions } = useAdmin();
  const { hideToast } = actions;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, toast.undo ? 5000 : 3000);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  return (
    <div className={toast ? "toast show" : "toast"} role="status" aria-live="polite">
      <Icon name="check" strokeWidth={2.5} />
      <span>{toast?.message}</span>
      {toast?.undo && (
        <button type="button" onClick={() => { toast.undo!(); hideToast(); }}>
          Undo
        </button>
      )}
    </div>
  );
}

export function ConfirmHost() {
  const { confirm, actions } = useAdmin();
  const ref = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (confirm && !dialog.open) dialog.showModal();
    if (!confirm && dialog.open) dialog.close();
  }, [confirm]);

  function ok() {
    if (!confirm) return;
    setSaving(true);
    // Sample data: a short wait stands in for the server action
    setTimeout(() => {
      confirm.action();
      setSaving(false);
      actions.closeConfirm();
    }, 700);
  }

  return (
    <dialog ref={ref} onClose={actions.closeConfirm}>
      <form className="dlg" method="dialog">
        <h2>{confirm?.title}</h2>
        <p>{confirm?.body}</p>
        <div className="dlg-actions">
          <button className="btn" value="cancel">Cancel</button>
          <button className="btn primary" type="button" onClick={ok} disabled={saving}>
            {saving ? <><i className="spin" />Saving</> : confirm?.ok}
          </button>
        </div>
      </form>
    </dialog>
  );
}

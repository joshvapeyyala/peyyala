"use client";

// What's open over a page: one thing's details, or a form. Cancel on a form
// goes back to the details it came from; once it's saved or deleted (done), it
// just closes, so the note's Undo can be clicked.
import { useState } from "react";
import { createPortal } from "react-dom";
import { PopUp, type PopUpForm } from "./form-button";

type Over = { kind: "details"; id: string } | { kind: "form"; form: PopUpForm; back?: string; done?: boolean };

/** exists: whether the details a form came from are still there to go back to */
export function usePopUps(exists: (id: string) => boolean) {
  const [over, setOver] = useState<Over>();

  const markDone = () => setOver((now) => (now?.kind === "form" ? { ...now, done: true } : now));

  /** back: the details to go back to on Cancel */
  const showForm = (form: PopUpForm, back?: string) => {
    const watched = <T extends Pick<PopUpForm, "save">>(one: T): T => ({
      ...one,
      save: async (sent) => {
        const answer = await one.save(sent);
        if (!answer.hasError) markDone();
        return answer;
      },
    });
    setOver({ kind: "form", form: { ...watched(form), tabs: form.tabs?.map((tab) => ({ ...tab, form: watched(tab.form) })) }, back });
  };

  const closeForm = () => setOver((now) => (now?.kind === "form" && !now.done && now.back && exists(now.back) ? { kind: "details", id: now.back } : undefined));

  return {
    /** The id whose details are open */
    shown: over?.kind === "details" ? over.id : undefined,
    showDetails: (id: string) => setOver({ kind: "details", id }),
    closeDetails: (id: string) => setOver((now) => (now?.kind === "details" && now.id === id ? undefined : now)),
    showForm,
    /** Call before a delete waits for Undo */
    markDone,
    /** Put it in the page */
    form: over?.kind === "form" ? createPortal(<PopUp {...over.form} close={closeForm} />, document.body) : null,
  };
}

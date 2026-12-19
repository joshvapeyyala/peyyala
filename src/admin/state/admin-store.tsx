"use client";

// The admin's state while it runs on sample data. Every screen reads and
// changes it through useAdmin(). Each action here becomes a server action
// when the database arrives (docs/plans/admin/00-overview.md, step 7); the
// screens keep calling the same names.
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { TemplateId } from "@/shared/lists/templates";
import { AVATAR_COLORS, FOLDERS, MAIL_DOMAIN, availabilityById, type FolderId } from "../options";
import type { AdminSettings, Attachment, AvailabilityId, Availability, Conversation, StatusId } from "../types";

export type Toast = { id: number; message: string; undo?: () => void };
export type Confirm = { title: string; body: string; ok: string; action: () => void };

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const isOwnAddress = (address: string) => address.endsWith(MAIL_DOMAIN);
export const unreadCount = (list: Conversation[]) => list.filter((c) => c.unread && !c.archived && !c.spam).length;

function useAdminState(initial: { settings: AdminSettings; conversations: Conversation[] }) {
  const [settings, setSettings] = useState(initial.settings);
  const [conversations, setConversations] = useState(initial.conversations);
  const [folder, setFolder] = useState<FolderId>("all");
  /* Opens on a thread with replies; the unread ones stay unread */
  const [openId, setOpenId] = useState<string | null>("c3");
  const [toastState, setToast] = useState<Toast | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const toast = useCallback((message: string, undo?: () => void) => setToast({ id: Date.now(), message, undo }), []);
  const ask = useCallback((c: Confirm) => setConfirm(c), []);

  const update = useCallback((id: string, change: (c: Conversation) => Partial<Conversation>) => {
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, ...change(c) } : c)));
  }, []);

  /* ---------- Settings ---------- */
  const saveAvailability = useCallback((availability: Availability) => {
    setSettings((s) => ({ ...s, availability }));
    toast("Availability updated on peyyala.com.");
  }, [toast]);

  /** From the profile menu: that option's standard wording, with undo */
  const quickAvailability = useCallback((id: AvailabilityId) => {
    const before = settings.availability;
    if (id === before.id) return;
    const option = availabilityById(id);
    setSettings((s) => ({ ...s, availability: { id, text: option.text } }));
    toast(`You're now “${option.label}” on peyyala.com.`, () => setSettings((s) => ({ ...s, availability: before })));
  }, [settings.availability, toast]);

  const saveMail = useCallback((address: string, name: string) => {
    setSettings((s) => {
      const changed = address !== s.mail.address;
      const oldAddresses = changed && !s.mail.oldAddresses.includes(s.mail.address) ? [...s.mail.oldAddresses, s.mail.address] : s.mail.oldAddresses;
      return {
        ...s,
        mail: { address, name, oldAddresses, sendAddress: changed && isOwnAddress(address) ? address : s.mail.sendAddress },
      };
    });
    toast(address !== settings.mail.address ? `Your email is now ${address}.` : "Name on your emails saved.");
  }, [settings.mail.address, toast]);

  const makeLive = useCallback((id: TemplateId, label: string) => {
    setSettings((s) => ({ ...s, liveTemplate: id }));
    toast(`${label} is now live on peyyala.com.`);
  }, [toast]);

  /* ---------- Inbox ---------- */
  const openConversation = useCallback((id: string) => {
    const c = conversations.find((x) => x.id === id);
    if (!c) return;
    setOpenId(id);
    if (c.unread) update(id, () => ({ unread: false }));
    // Switch folder if the conversation isn't in the one showing
    setFolder((f) => (FOLDERS.find((x) => x.id === f)!.test(c) ? f : FOLDERS.find((x) => x.test(c))!.id));
  }, [conversations, update]);

  const firstOther = useCallback((id: string) => {
    const test = FOLDERS.find((x) => x.id === folder)!.test;
    return conversations.find((c) => c.id !== id && test(c))?.id ?? null;
  }, [conversations, folder]);

  const archive = useCallback((id: string) => {
    const c = conversations.find((x) => x.id === id)!;
    const archived = !c.archived;
    update(id, () => ({ archived }));
    if (archived) setOpenId(firstOther(id));
    toast(archived ? "Conversation archived." : "Moved back to the inbox.", () => {
      update(id, () => ({ archived: !archived }));
      setOpenId(id);
    });
  }, [conversations, update, firstOther, toast]);

  const setSpam = useCallback((id: string, spam: boolean) => {
    const c = conversations.find((x) => x.id === id)!;
    update(id, () => ({ spam }));
    if (spam) setOpenId(firstOther(id));
    toast(spam ? `Moved to Spam. Future emails from ${c.email} go there too.` : "Moved to the inbox.", () => {
      update(id, () => ({ spam: !spam }));
      setOpenId(id);
    });
  }, [conversations, update, firstOther, toast]);

  const remove = useCallback((id: string) => {
    setConversations((list) => list.filter((c) => c.id !== id));
    setOpenId(firstOther(id));
    toast("Conversation deleted.");
  }, [firstOther, toast]);

  const reply = useCallback((id: string, text: string, atts: Attachment[]) => {
    const c = conversations.find((x) => x.id === id)!;
    update(id, (x) => ({
      msgs: [...x.msgs, { from: "me", time: nowTime(), text, status: "delivered", atts: atts.length ? atts : undefined }],
      status: x.status === "new" ? "replied" : x.status,
    }));
    toast(`Reply emailed to ${c.email}.`);
  }, [conversations, update, toast]);

  const newEmail = useCallback((to: string, subject: string, body: string, atts: Attachment[]) => {
    const known = conversations.find((c) => c.email.toLowerCase() === to.toLowerCase());
    const guessedName = to.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
    const c: Conversation = {
      id: `c${Date.now()}`, via: "email", subject, topic: null, status: "replied", note: "",
      name: known?.name ?? guessedName, email: to, color: known?.color ?? AVATAR_COLORS[conversations.length % AVATAR_COLORS.length],
      firstSeen: `Today, ${nowTime()}`,
      msgs: [{ from: "me", day: "Today", time: nowTime(), text: body, status: "delivered", atts: atts.length ? atts : undefined }],
    };
    setConversations((list) => [c, ...list]);
    setFolder("all");
    setOpenId(c.id);
    toast(`Email sent to ${to}.`);
  }, [conversations, toast]);

  const setStatus = useCallback((id: string, status: StatusId) => update(id, () => ({ status })), [update]);
  const setNote = useCallback((id: string, note: string) => update(id, () => ({ note })), [update]);
  const toggleStar = useCallback((id: string) => update(id, (c) => ({ starred: !c.starred })), [update]);
  const markUnread = useCallback((id: string) => {
    update(id, () => ({ unread: true }));
    toast("Marked as unread.");
  }, [update, toast]);

  return {
    settings, conversations, folder, openId, toast: toastState, confirm,
    actions: {
      showToast: toast, hideToast: () => setToast(null), ask, closeConfirm: () => setConfirm(null),
      setFolder, setOpenId,
      saveAvailability, quickAvailability, saveMail, makeLive,
      openConversation, archive, setSpam, remove, reply, newEmail, setStatus, setNote, toggleStar, markUnread,
    },
  };
}

type AdminContext = ReturnType<typeof useAdminState>;
const Context = createContext<AdminContext | null>(null);

export function AdminProvider({ children, settings, conversations }: { children: ReactNode; settings: AdminSettings; conversations: Conversation[] }) {
  const state = useAdminState({ settings, conversations });
  return <Context.Provider value={state}>{children}</Context.Provider>;
}

export function useAdmin() {
  const value = useContext(Context);
  if (!value) throw new Error("useAdmin() needs <AdminProvider> above it.");
  return value;
}

"use client";

// Settings: availability and email side by side, the template below.
// Each card keeps its own unsaved draft; the key starts a fresh draft
// whenever the saved value changes (e.g. from the profile menu).
import { useAdmin } from "../state/admin-store";
import { AvailabilityCard } from "./availability-card";
import { EmailCard } from "./email-card";
import { TemplatesCard } from "./templates-card";

export function Settings() {
  const { settings } = useAdmin();
  const { availability, mail } = settings;

  return (
    <div className="scroll">
      <main className="content settings">
        <div className="page-h">
          <h1>Settings</h1>
          <p>Whether you&apos;re taking work, how people reach you, and how peyyala.com looks.</p>
        </div>
        <div className="set-grid">
          <AvailabilityCard key={`${availability.id}|${availability.text}`} />
          <EmailCard key={`${mail.address}|${mail.name}`} />
        </div>
        <TemplatesCard />
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";

// The email address with a Copy button
export function CopyEmail({ email, idle, done }: { email: string; idle: string; done: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="copybox">
      <span>
        <a href={`mailto:${email}`}>{email}</a>
      </span>
      <button className="btn primary" type="button" onClick={copy}>
        {copied ? done : idle}
      </button>
    </div>
  );
}

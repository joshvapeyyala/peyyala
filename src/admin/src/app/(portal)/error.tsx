"use client";

import { Message } from "@/frontend/components/ui/message";

export default function PortalError() {
  return (
    <Message
      title="Something went wrong"
      action={
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      }
    >
      This page couldn&apos;t load. What you saved before is safe.
    </Message>
  );
}

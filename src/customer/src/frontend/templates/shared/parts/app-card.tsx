import Image from "next/image";
import type { App } from "@/frontend/content/types";
import { Chips } from "./chips";
import { TextLink } from "./text-link";

// One app in My apps: screenshot, name, summary, tools and link
export function AppCard({ app, liveLabel }: { app: App; liveLabel: string }) {
  return (
    <article className="card proj reveal">
      <a className="device" href={app.link.href} target="_blank" rel="noreferrer">
        <Image src={app.image.src} width={app.image.width} height={app.image.height} alt={app.image.alt} sizes="(max-width: 900px) 100vw, 520px" />
      </a>
      <div>
        <span className="app-emoji" aria-hidden="true">
          {app.emoji}
        </span>
        <h3>
          {app.name} <span className="live">{liveLabel}</span>
        </h3>
        <p className="cat">{app.category}</p>
        <p className="sum">{app.summary}</p>
        <Chips items={app.tools} className="tools" />
        <TextLink link={app.link} className="btn" />
      </div>
    </article>
  );
}

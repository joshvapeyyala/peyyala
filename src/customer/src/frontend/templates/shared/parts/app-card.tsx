import Image from "next/image";
import { appPath } from "@/frontend/content/pages";
import type { App } from "@/frontend/content/types";
import { Chips } from "./chips";
import { TextLink } from "./text-link";

// One app in My apps: screenshot, name, summary, tools, and links to its own page and to the app
export function AppCard({ app, liveLabel, moreLabel }: { app: App; liveLabel: string; moreLabel: string }) {
  return (
    <article className="card proj reveal">
      <a className="device" href={appPath(app)}>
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
        <div className="links">
          <a className="btn" href={appPath(app)}>
            {moreLabel} {app.name} →
          </a>
          <TextLink link={app.link} className="btn" />
        </div>
      </div>
    </article>
  );
}

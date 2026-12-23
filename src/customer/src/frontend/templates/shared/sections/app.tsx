import Image from "next/image";
import { appPath } from "@/frontend/content/pages";
import type { SectionProps } from "../../types";
import { Chips } from "../parts/chips";
import { TextLink } from "../parts/text-link";

// One app's own page: what it is, what it does, what it's built with
export function AppDetail({ site, page }: SectionProps) {
  const { app } = page;
  if (!app) return null;
  const { apps, page: words } = site.work;
  return (
    <section id="app">
      <div className="wrap">
        <TextLink link={words.back} className="back" />
        <div className="card apphead" data-app={apps.indexOf(app) + 1}>
          <div>
            <span className="app-emoji" aria-hidden="true">
              {app.emoji}
            </span>
            <h1>{app.name}</h1>
            <p className="cat">
              {app.category} · {words.by}
            </p>
            <p className="sum">{app.summary}</p>
            <TextLink link={app.link} className="btn primary" />
          </div>
          <div className="device">
            <Image src={app.image.src} width={app.image.width} height={app.image.height} alt={app.image.alt} sizes="(max-width: 900px) 100vw, 620px" preload />
          </div>
        </div>
        <div className="svc">
          {app.features.map((feature) => (
            <div key={feature.id} className="card reveal">
              <span className="ic" aria-hidden="true">
                {feature.emoji}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
        <h2 className="flowh">{words.builtWith}</h2>
        <Chips items={app.tools} className="builtwith" />
        <h2 className="flowh">{words.more}</h2>
        <div className="others">
          {apps
            .filter((other) => other !== app)
            .map((other) => (
              <a key={other.id} className="btn" href={appPath(other)}>
                {other.emoji} {other.name}
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}

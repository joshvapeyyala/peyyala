import type { SectionProps } from "../../types";
import { IsoStack } from "../../shared/parts/iso-stack";

// Clean's hero: text with an underline swoosh on the left, the 3D layer stack on the right
export function CleanHero({ site }: SectionProps) {
  const { hero } = site;

  return (
    <section className="hero">
      <span className="streak streak-1" aria-hidden="true" />
      <span className="streak streak-2" aria-hidden="true" />
      <div className="wrap">
        <div>
          <p className="hello">
            <span className="wave" aria-hidden="true">
              👋
            </span>
            {hero.hello}
          </p>
          <h1>
            {hero.title.start}
            <em>{hero.title.highlight}</em>
          </h1>
          <svg className="swoosh" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="swoosh-fill" x1="0" x2="1">
                <stop offset="0" stopColor="currentColor" stopOpacity=".55" />
                <stop offset=".45" stopColor="currentColor" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".7" />
              </linearGradient>
            </defs>
            <path d="M2 12.6 C60 6.4 150 0.8 298 3.6 C170 9.8 70 12.6 2 12.6 Z" fill="url(#swoosh-fill)" />
          </svg>
          <p className="lead">{hero.lead}</p>
          <div className="ctas">
            <a href={hero.cta.href} className="btn primary">
              {hero.cta.label}
            </a>
          </div>
          <div className="mini">
            {hero.facts.map((fact) => (
              <div key={fact.id}>
                <b>{fact.value}</b>
                <span>{fact.label}</span>
              </div>
            ))}
            <span className="status">
              <b aria-hidden="true" />
              {hero.status}
            </span>
          </div>
        </div>
        <IsoStack layers={hero.layers} layerLabel={hero.stack.layerLabel} hint={hero.stack.hint} />
      </div>
    </section>
  );
}

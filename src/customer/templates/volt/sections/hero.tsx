import type { SectionProps } from "../../types";
import { IsoStack } from "../../shared/parts/iso-stack";

// Volt's hero: diagonal bands and a lime wedge behind, the heading on the
// left, the 3D layer stack across the wedge's edge on the right
export function VoltHero({ site }: SectionProps) {
  const { hero } = site;

  return (
    <section className="hero">
      <span className="shard shard-a" aria-hidden="true" />
      <span className="shard shard-b" aria-hidden="true" />
      <span className="shard wedge-edge" aria-hidden="true" />
      <span className="shard wedge" aria-hidden="true" />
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
          <span className="underscore" aria-hidden="true" />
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

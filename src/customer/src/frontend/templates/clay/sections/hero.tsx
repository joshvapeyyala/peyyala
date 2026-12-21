import type { SectionProps } from "../../types";

// Decoration only: the sparkles around the clay blocks
const sparks = ["✨", "⭐", "💫"];

// Clay's hero: text on the left, friendly clay blocks (one per layer) on the right
export function ClayHero({ site }: SectionProps) {
  const { hero } = site;
  const topFirst = [...hero.layers].reverse();

  return (
    <section className="hero">
      <span className="blob blob-1" aria-hidden="true" />
      <span className="blob blob-2" aria-hidden="true" />
      <div className="wrap">
        <div>
          <p className="hello">
            <span className="wave" aria-hidden="true">
              👋
            </span>{" "}
            {hero.hello}
          </p>
          <h1>
            {hero.title.start}
            <br />
            <span className="hl">{hero.title.highlight}</span>
          </h1>
          <p className="lead">{hero.lead}</p>
          <div className="ctas">
            <a href={hero.cta.href} className="btn primary">
              {hero.cta.label}
            </a>
          </div>
          <div className="facts">
            {hero.facts.map((fact) => (
              <span key={fact.id}>
                <b>{fact.value}</b>
                {fact.label}
              </span>
            ))}
            <span>🟢 {hero.status}</span>
          </div>
        </div>

        <div className="stackart" role="img" aria-label={`Four friendly clay blocks stacked: ${hero.layers.map((layer) => layer.name).join(", ")}`}>
          {sparks.map((spark, index) => (
            <span key={spark} className={`spark spark-${index + 1}`} aria-hidden="true">
              {spark}
            </span>
          ))}
          {topFirst.map((layer) => (
            <div key={layer.id} className={`blk b-${layer.id}`}>
              <div className="face">
                <div className="eyes">
                  <i />
                  <i />
                </div>
                <div className="mouth" />
              </div>
              <span className="tag">
                {layer.name} {layer.emoji}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

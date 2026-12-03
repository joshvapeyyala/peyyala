import type { SectionProps } from "../../types";
import { HowStory } from "../behaviour/how-story";
import { ScrollStop } from "../behaviour/scroll-stop";
import { Chips } from "../parts/chips";
import { SectionIntro } from "../parts/section-intro";

// How I build: step cards on the left, a stage on the right that builds an
// app as you scroll. Each step and its "parts you don't see" sit in a
// .step-group: invisible to the layout on desktop, one card per step on
// phones, where the scroll story gives way to a plain list (HowStory). The stage's drawing is plain code on purpose (each layer
// is drawn differently); its tables, endpoints and badges come from the data.
export function How({ site }: SectionProps) {
  const { how } = site;
  const extras = new Map(how.steps.flatMap((step) => step.extras).map((extra) => [extra.id, extra]));

  // A small badge on the stage for one of the "parts you don't see"
  const badge = (id: string, className = "") => {
    const extra = extras.get(id);
    if (!extra) return null;
    return (
      <i className={`hb ${className}`.trim()} data-k={id} title={extra.title}>
        {extra.emoji}
      </i>
    );
  };

  return (
    <section className="story" id="how">
      <div className="wrap">
        <SectionIntro intro={how} />
        <div className="story-grid">
          <div className="steps">
            {how.steps.map((step, index) => (
              <div key={step.id} className="step-group">
                <div className="step" data-s={index + 1}>
                  <span className="n">{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <Chips items={step.tools} className="tools" />
                </div>
                {step.extras.map((extra) => (
                  <div key={extra.id} className="step mini" data-s={index + 1} data-k={extra.id} data-cap={extra.caption}>
                    <span className="ic" aria-hidden="true">
                      {extra.emoji}
                    </span>
                    <div>
                      <em>{how.extraLabel}</em>
                      <h4>{extra.title}</h4>
                      <p>{extra.text}</p>
                      <small>{extra.tags}</small>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="stage s1">
            <div className="chrome">
              <i />
              <i />
              <i />
              <span className="url">{how.steps[0].url}</span>
              {badge("seo", "hb-url")}
            </div>
            <div className="canvas">
              <div className="layer l1">
                {how.stage.tables.map((table) => (
                  <div key={table.id} className="tbl">
                    {table.name}
                    <span className="cols">
                      {table.columns.map((column) => (
                        <b key={column}>{column}</b>
                      ))}
                    </span>
                  </div>
                ))}
                <i className="rel r1" />
                <i className="rel r2" />
                {badge("bk")}
              </div>
              <div className="layer l2">
                {how.stage.endpoints.map((endpoint) => (
                  <span key={endpoint.id} className="pill">
                    <b>{endpoint.method}</b> {endpoint.path}
                    {badge(endpoint.extra)}
                  </span>
                ))}
              </div>
              <div className="layer l3">
                <div className="app">
                  <div className="bar">
                    <i />
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="stats">
                    {["128", "42", "9"].map((value) => (
                      <div key={value}>
                        <b>{value}</b>
                        <s />
                      </div>
                    ))}
                  </div>
                  <div className="rows">
                    <div>
                      <i />
                      <s />
                    </div>
                  </div>
                </div>
                {badge("sp", "hb-tl")}
                {badge("ts")}
              </div>
              <div className="layer l4">
                {how.stage.live}
                {badge("mo")}
              </div>
              <div className="conf" />
            </div>
            <div className="prog" aria-hidden="true">
              {how.steps.map((step) => (
                <i key={step.id} />
              ))}
            </div>
            <p className="cap">{how.steps[0].caption}</p>
          </div>
        </div>
      </div>
      <HowStory urls={how.steps.map((step) => step.url)} captions={how.steps.map((step) => step.caption)} />
      <ScrollStop sectionId="how" />
    </section>
  );
}

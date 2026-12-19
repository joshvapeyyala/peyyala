import type { SectionProps } from "../../types";
import { FlowStep } from "../parts/flow-step";
import { SectionIntro } from "../parts/section-intro";
import { ServiceCard } from "../parts/service-card";
import { TextLink } from "../parts/text-link";

// Work with me: services, how working together goes, and the start card
export function Services({ site }: SectionProps) {
  const { services } = site;
  return (
    <section id="services">
      <div className="wrap">
        <SectionIntro intro={services} />
        <div className="svc">
          {services.services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
        <h3 className="flowh">{services.flowTitle}</h3>
        <ol className="card flow2 reveal">
          {services.flow.map((step, index) => (
            <FlowStep key={step.id} step={step} number={index + 1} />
          ))}
        </ol>
        <div className="card start reveal" id="start">
          <div>
            <span className="ic" aria-hidden="true">
              {services.start.emoji}
            </span>
            <h3>{services.start.title}</h3>
            <p>{services.start.text}</p>
          </div>
          <TextLink link={services.start.cta} className="btn primary" />
        </div>
      </div>
    </section>
  );
}

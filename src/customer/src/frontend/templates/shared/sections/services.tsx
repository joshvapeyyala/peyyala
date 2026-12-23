import type { SectionProps } from "../../types";
import { Flow } from "../parts/flow";
import { SectionIntro } from "../parts/section-intro";
import { ServiceCard } from "../parts/service-card";
import { TextLink } from "../parts/text-link";

// Work with me: services, how working together goes, and the start card.
// The home page shows only the services, with a link to the rest.
export function Services({ site, page, heading }: SectionProps) {
  const { services } = site;
  return (
    <section id="services">
      <div className="wrap">
        <SectionIntro intro={services} heading={heading} />
        <div className="svc">
          {services.services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
        {page.id === "home" ? (
          <TextLink link={services.more} className="btn more" />
        ) : (
          <>
            <Flow services={services} />
            <div className="card start reveal">
              <div>
                <span className="ic" aria-hidden="true">
                  {services.start.emoji}
                </span>
                <h3>{services.start.title}</h3>
                <p>{services.start.text}</p>
              </div>
              <TextLink link={services.start.cta} className="btn primary" />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

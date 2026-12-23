import type { SectionProps } from "../../types";
import { CopyEmail } from "../behaviour/copy-email";
import { Emoji } from "../parts/emoji";
import { TextLink } from "../parts/text-link";

// Say hi. The three .orn spans are decoration each template draws its own way.
export function Contact({ site, heading: Heading = "h2" }: SectionProps) {
  const { contact, person } = site;
  return (
    <section id="contact">
      <div className="wrap">
        <div className="hi reveal">
          <span className="orn orn-1" aria-hidden="true" />
          <span className="orn orn-2" aria-hidden="true" />
          <span className="orn orn-3" aria-hidden="true" />
          <div className="hi-text">
            <Heading>
              {contact.title.text} <Emoji emoji={contact.title.emoji} />
            </Heading>
            <p>{contact.text}</p>
            <span className="reply">
              <b aria-hidden="true" />
              {contact.reply}
            </span>
          </div>
          <div className="hi-links">
            <CopyEmail email={person.email} idle={contact.copy.idle} done={contact.copy.done} />
            <div className="row">
              {contact.links.map((link) => (
                <TextLink key={link.href} link={link} className="btn ghost" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

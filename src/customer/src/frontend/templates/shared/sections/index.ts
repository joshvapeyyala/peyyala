// The shared version of every section except the hero (each template draws its own)
import type { Section, SectionId } from "../../types";
import { About } from "./about";
import { AppDetail } from "./app";
import { Contact } from "./contact";
import { FlowSection } from "./flow";
import { Footer } from "./footer";
import { Header } from "./header";
import { How } from "./how";
import { Services } from "./services";
import { Studio } from "./studio";
import { Work } from "./work";

export const sharedSections: Omit<Record<SectionId, Section>, "hero"> = {
  header: Header,
  how: How,
  work: Work,
  studio: Studio,
  about: About,
  services: Services,
  contact: Contact,
  flow: FlowSection,
  app: AppDetail,
  footer: Footer,
};

// The shared version of every section except the hero (each template draws its own)
import type { Section, SectionId } from "../../types";
import { About } from "./about";
import { Contact } from "./contact";
import { Footer } from "./footer";
import { Header } from "./header";
import { How } from "./how";
import { Services } from "./services";
import { Work } from "./work";

export const sharedSections: Omit<Record<SectionId, Section>, "hero"> = {
  header: Header,
  how: How,
  work: Work,
  about: About,
  services: Services,
  contact: Contact,
  footer: Footer,
};

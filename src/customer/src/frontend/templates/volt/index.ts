// Template "volt" (design 26)
import type { Template } from "../types";
import "./tokens.css";
import "./volt.css";
import { fontClassName } from "./fonts";
import { VoltHero } from "./sections/hero";

export const volt: Template = {
  fontClassName,
  sections: { hero: VoltHero },
};

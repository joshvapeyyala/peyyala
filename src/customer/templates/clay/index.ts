// Template "clay" (design 22)
import type { Template } from "../types";
import "./tokens.css";
import "./clay.css";
import { fontClassName } from "./fonts";
import { ClayHero } from "./sections/hero";

export const clay: Template = {
  fontClassName,
  sections: { hero: ClayHero },
};

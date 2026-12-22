// Template "clay" (design 22)
import type { Template } from "../types";
import "./tokens.css";
import "./clay.css";
import { fontClassName } from "./fonts";
import sharePicture from "./share.png";
import { ClayHero } from "./sections/hero";

export const clay: Template = {
  fontClassName,
  sharePicture,
  sections: { hero: ClayHero },
};

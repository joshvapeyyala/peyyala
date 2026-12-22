// Template "volt" (design 26)
import type { Template } from "../types";
import "./tokens.css";
import "./volt.css";
import { fontClassName } from "./fonts";
import sharePicture from "./share.png";
import { VoltHero } from "./sections/hero";

export const volt: Template = {
  fontClassName,
  sharePicture,
  sections: { hero: VoltHero },
};

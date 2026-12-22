// Template "volt" (design 26)
import type { Template } from "../types";
import "./tokens.css";
import "./volt.css";
import appleIcon from "./apple-icon.png";
import { fontClassName } from "./fonts";
import icon from "./icon.png";
import sharePicture from "./share.png";
import { VoltHero } from "./sections/hero";

export const volt: Template = {
  fontClassName,
  sharePicture,
  icon,
  appleIcon,
  sections: { hero: VoltHero },
};

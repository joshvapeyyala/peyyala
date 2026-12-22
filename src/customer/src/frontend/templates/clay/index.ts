// Template "clay" (design 22)
import type { Template } from "../types";
import "./tokens.css";
import "./clay.css";
import appleIcon from "./apple-icon.png";
import { fontClassName } from "./fonts";
import icon from "./icon.png";
import sharePicture from "./share.png";
import { ClayHero } from "./sections/hero";

export const clay: Template = {
  fontClassName,
  sharePicture,
  icon,
  appleIcon,
  sections: { hero: ClayHero },
};

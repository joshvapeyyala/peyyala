// Template "clean" (design 23)
import type { Template } from "../types";
import "./tokens.css";
import "./clean.css";
import appleIcon from "./apple-icon.png";
import { fontClassName } from "./fonts";
import icon from "./icon.png";
import sharePicture from "./share.png";
import { CleanHero } from "./sections/hero";

export const clean: Template = {
  fontClassName,
  sharePicture,
  icon,
  appleIcon,
  sections: { hero: CleanHero },
};

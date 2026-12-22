// Template "clean" (design 23)
import type { Template } from "../types";
import "./tokens.css";
import "./clean.css";
import { fontClassName } from "./fonts";
import sharePicture from "./share.png";
import { CleanHero } from "./sections/hero";

export const clean: Template = {
  fontClassName,
  sharePicture,
  sections: { hero: CleanHero },
};

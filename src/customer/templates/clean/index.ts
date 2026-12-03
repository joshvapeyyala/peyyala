// Template "clean" (design 23). Placeholder until step 5 of
// docs/plans/frontend: it renders the shared sections unstyled.
import type { Template } from "../types";
import { ClayHero } from "../clay/sections/hero";

export const clean: Template = {
  fontClassName: "",
  sections: { hero: ClayHero },
};

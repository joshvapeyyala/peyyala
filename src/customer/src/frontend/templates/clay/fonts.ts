// Clay's fonts, self-hosted by next/font. Not preloaded: every template's
// fonts are declared, but only the live template's are used on the page.
import { Fredoka, Nunito } from "next/font/google";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-fredoka", display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-nunito", display: "swap", preload: false });

export const fontClassName = `${fredoka.variable} ${nunito.variable}`;

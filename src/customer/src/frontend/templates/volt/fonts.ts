// Volt's fonts, self-hosted by next/font. Not preloaded: every template's
// fonts are declared, but only the live template's are used on the page.
import { Chakra_Petch, Inter, Poppins } from "next/font/google";

/** Headings: heavy italic, set in capitals for short ones */
const poppins = Poppins({ subsets: ["latin"], weight: ["600", "800"], style: ["normal", "italic"], variable: "--font-volt-display", display: "swap", preload: false });
/** Labels: the squared, techy face */
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-volt-label", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-volt-body", display: "swap", preload: false });

export const fontClassName = `${poppins.variable} ${chakra.variable} ${inter.variable}`;

// Clean's fonts, self-hosted by next/font. Not preloaded: every template's
// fonts are declared, but only the live template's are used on the page.
import { Inter, Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-poppins", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap", preload: false });

export const fontClassName = `${poppins.variable} ${inter.variable}`;

// The admin's fonts, self-hosted by next/font
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });

export const fontClassName = [inter, fraunces, mono].map((font) => font.variable).join(" ");

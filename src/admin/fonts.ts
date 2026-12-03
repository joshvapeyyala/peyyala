// The admin's one font, self-hosted by next/font (the look uses Inter only)
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });

export const fontClassName = inter.variable;

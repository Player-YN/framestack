import { Bricolage_Grotesque, Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";

/**
 * FrameStack v3 Pure Warm Daylight Archival Gallery Typography System:
 * - Kinetic Display = Bricolage Grotesque (variable wght/opsz/wdth)
 * - Editorial Italic Accent = Instrument Serif (italic 400)
 * - Clean UI / Heading Fallback = Geist Variable (100–900, local)
 * - Telemetry / Code Monospace = Geist Mono Variable (100–900, local)
 */
export const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  axes: ["opsz", "wdth"],
  display: "swap",
  variable: "--font-display",
});

export const fontSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-serif",
});

export const fontHeading = localFont({
  src: "../app/fonts/GeistVF.woff",
  variable: "--font-heading",
  display: "swap",
  weight: "100 900",
});

export const fontBody = localFont({
  src: "../app/fonts/GeistVF.woff",
  variable: "--font-body",
  display: "swap",
  weight: "100 900",
});

export const fontMono = localFont({
  src: "../app/fonts/GeistMonoVF.woff",
  variable: "--font-mono",
  display: "swap",
  weight: "100 900",
});

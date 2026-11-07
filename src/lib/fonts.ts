import localFont from "next/font/local";

/** Film-credit serif for titles. Latin only; CJK falls through the stack in tailwind.config. */
export const fontHeading = localFont({
  src: "../app/fonts/fraunces-latin-wght-normal.woff2",
  variable: "--font-heading",
  display: "swap",
  weight: "100 900",
});

export const fontBody = localFont({
  src: "../app/fonts/source-sans-3-latin-wght-normal.woff2",
  variable: "--font-body",
  display: "swap",
  weight: "100 900",
});

/** Receipt lines, counts, and hostnames — measurement, not a costume. */
export const fontMono = localFont({
  src: [
    { path: "../app/fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

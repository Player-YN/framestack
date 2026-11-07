import localFont from "next/font/local";

export const fontHeading = localFont({ src: "../app/fonts/GeistVF.woff", variable: "--font-heading", display: "swap", weight: "100 900" });
export const fontBody = localFont({ src: "../app/fonts/InterVariable.ttf", display: "swap", variable: "--font-body", weight: "100 900" });
export const fontMono = localFont({ src: "../app/fonts/GeistMonoVF.woff", variable: "--font-mono", display: "swap", weight: "100 900" });

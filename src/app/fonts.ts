import { Lato, Montserrat, Ubuntu, Ubuntu_Mono } from "next/font/google";

/*
 * Brand faces (Brand Guidelines V1.5, p. 8): Montserrat for headlines, Ubuntu for subheaders and
 * lead-ins, Lato for body copy. Ubuntu Mono is ours, for labels. Born Ready (script) is a paid face
 * and is not loaded. Each call only declares a CSS variable; tokens.css maps them to roles.
 * Nothing is preloaded: a face is fetched when a page first uses it.
 */
export const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});

export const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ubuntu",
  display: "swap",
  preload: false,
});

export const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-lato",
  display: "swap",
  preload: false,
});

export const ubuntuMono = Ubuntu_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ubuntu-mono",
  display: "swap",
  preload: false,
});

export const fontVariables = [montserrat, ubuntu, lato, ubuntuMono].map((f) => f.variable).join(" ");

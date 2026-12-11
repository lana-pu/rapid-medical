import { Lato, Montserrat, Ubuntu } from "next/font/google";

/*
 * Brand faces (Brand Guidelines V1.5, p. 8): Montserrat for headlines, Ubuntu for subheaders and
 * lead-ins and labels, Lato for body copy. Born Ready (script) is a paid face
 * and is not loaded. Each call only declares a CSS variable; tokens.css maps them to roles.
 * Nothing is preloaded: a face is fetched when a page first uses it.
 */
export const montserrat = Montserrat({
  subsets: ["latin"],
  // variable: headings and figures are weight 565 (DESIGN.md → Типографика), static 500 / 600 cannot give it
  weight: "variable",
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

export const fontVariables = [montserrat, ubuntu, lato].map((f) => f.variable).join(" ");

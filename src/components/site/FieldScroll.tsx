"use client";

import { useEffect } from "react";

/**
 * Moves the light of `.field-light` with the page scroll in browsers that cannot do it in CSS
 * (no `animation-timeline: scroll()`): writes the scroll progress 0…1 into `--field-sp` on <html>.
 * Where CSS can do it, this component does nothing. See docs/DESIGN.md → «Фон поля».
 */
export function FieldScroll() {
  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()")) return;
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--field-sp", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty("--field-sp");
    };
  }, []);
  return null;
}

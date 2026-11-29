"use client";

import { useEffect, type RefObject } from "react";

/**
 * Scrubs the lamp scene as the visitor moves through the hero stage.
 * All animation is progressive-enhancement: without JS the CSS fallback remains readable.
 */
export function useHeroScroll(stage: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = stage.current;
    if (!element) return;

    const scene = element.querySelector<HTMLElement>(".scene");
    const label = element.querySelector<HTMLElement>("#lbl");
    const progressBar = document.querySelector<HTMLElement>("#prog");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let disposed = false;

    const clamp = (value: number, min = 0, max = 1) =>
      Math.min(max, Math.max(min, value));
    const smooth = (value: number) => {
      const t = clamp(value);
      return t * t * (3 - 2 * t);
    };

    const render = () => {
      frame = 0;
      if (disposed) return;

      const rect = element.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = reducedMotion.matches ? 1 : clamp(-rect.top / scrollable);
      const light = reducedMotion.matches ? 1 : smooth((progress - 0.04) / 0.48);
      const spread = 0.35 + smooth((progress - 0.2) / 0.55) * 0.85;

      if (scene) {
        scene.style.setProperty("--l", light.toFixed(3));
        scene.style.setProperty("--sp", spread.toFixed(3));
        scene.style.setProperty("--b", (0.45 + light * 0.55).toFixed(3));
        scene.style.setProperty("--lt", (0.25 + light * 0.75).toFixed(3));
        scene.style.transform = `scale(${(1 + progress * 0.07).toFixed(4)})`;
      }

      element.querySelectorAll<SVGPathElement>(".ink[data-s]").forEach((path) => {
        const start = Number(path.dataset.s ?? 0);
        const drawn = clamp((progress - start) / 0.18);
        path.style.strokeDashoffset = String(1 - drawn);
      });

      if (label) {
        label.textContent =
          progress < 0.16 ? "Ready" :
          progress < 0.48 ? "Warming up" :
          progress < 0.78 ? "In focus" : "Study mode";
      }

      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress.toFixed(3)})`;
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    schedule();

    return () => {
      disposed = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedMotion.removeEventListener("change", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [stage]);
}

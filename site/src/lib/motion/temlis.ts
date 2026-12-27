import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Swiper from "swiper";
import { A11y, Navigation } from "swiper/modules";
import { idle, isPhone } from "./phone";

function load(src: string) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Couldn't load ${src}`));
    document.body.append(script);
  });
}

// temlis-scope.js first, then each section's scripts, in order: a section's
// script expects the scope helper to be there when it runs.
export async function startTemlisSections(scripts: string[]) {
  // Temlis sections are classic scripts that read GSAP from window (ADR 0133).
  // They get the same instance as the rest of the page, so their
  // ScrollTriggers follow Lenis like the hero's.
  // Swiper too, with the modules its bundle build would have registered.
  // eslint-disable-next-line react-hooks/rules-of-hooks -- Swiper's module registry, not a React hook.
  Swiper.use([Navigation, A11y]);
  Object.assign(window, { gsap, ScrollTrigger, SplitText, CustomEase, DrawSVGPlugin, Swiper });
  // Wilun's and Atniily's scripts play their entrances only when <html>
  // carries data-motion or .motion, which their templates set from an inline
  // head script.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.setAttribute("data-motion", "");
    document.documentElement.classList.add("motion");
  }
  const sources = ["/temlis/temlis-scope.js", ...scripts];
  if (!isPhone()) {
    for (const src of sources) await load(src);
    return;
  }

  // Most sections end by measuring the whole page again, a long freeze each on
  // a slow phone: they are measured together, once, after the last one.
  const refresh = ScrollTrigger.refresh.bind(ScrollTrigger);
  ScrollTrigger.refresh = () => {};
  try {
    for (const src of sources) {
      await idle();
      await load(src);
    }
    await idle();
  } finally {
    ScrollTrigger.refresh = refresh;
    ScrollTrigger.refresh();
  }
}

import { $$, reduceMotion } from "../utils/dom.js";

/* ---- after the build: sections ease up into view as you scroll to them ---- */
export function revealOnScroll() {
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("enter");
    en.target.addEventListener("animationend", () => en.target.classList.remove("enter"), { once: true });
    io.unobserve(en.target);
  }), { threshold: 0.04 });
  $$("main section, .footer").forEach(el => {
    if (el.getBoundingClientRect().top >= innerHeight) io.observe(el);
  });
}

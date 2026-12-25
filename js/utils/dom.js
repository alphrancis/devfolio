// Small helpers for finding, measuring and scrolling the page.

export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isPhone = () => matchMedia("(max-width: 960px)").matches;

// Positions are in page coordinates (the agent layer covers the whole page)
export function rel(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
}
// Bounds of an element's text (not its full block width)
export function textRel(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
}
export const grow = (r, p) => ({ x: r.x - p, y: r.y - p, w: r.w + p * 2, h: r.h + p * 2 });
export const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
export const scrollInstant = y => window.scrollTo({ top: y, behavior: "instant" });
// Hidden elements (e.g. the closed mobile menu) are revealed without an agent visit
export function offScreen(el) {
  const r = el.getBoundingClientRect();
  return r.width === 0 || r.height === 0 || r.left >= innerWidth || r.right <= 0;
}

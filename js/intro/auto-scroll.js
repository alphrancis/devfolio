import { SNAP_MIN_HOLD, SNAP_MAX_HOLD, GLIDE } from "../config.js";
import { $, $$, rel, maxScroll, scrollInstant } from "../utils/dom.js";
import { ease, runId } from "../utils/timing.js";
import { cardsBox } from "../page/project-cards.js";
import { active } from "./state.js";

/* ---- auto-scroll ----
   The page snaps down one section (or one screenful of a tall section) at a time and holds while
   that screen is built, then snaps to the next, from the top to the footer. Agents pick up
   whatever has come on screen; anything still unfinished when the scroll has passed gets
   finished where it is. */
let followRaf = 0;
export function onScreen(el) {
  if (el.closest(".nav")) return true; // the nav bar is fixed: always on screen
  if (scrollY >= maxScroll() - 2) return true; // bottom of the page: nowhere further to scroll
  const reach = scrollY + innerHeight - 90 + innerHeight * 0.15; // a sliver past the agent bar
  // the top row of project cards is built as one: once the deck is in reach, all of it is
  if (el.closest("#cards") && !el.closest("[data-from]")) return rel(cardsBox).y + 120 <= reach;
  const r = rel(el);
  // tall pieces only need their top part in reach
  return r.y + Math.min(r.h, innerHeight * 0.4) <= reach;
}
// Snaps down the page one section at a time: a quick glide that centres the next section's content
// in the space between the nav bar and the agent bar (a section taller than that space is shown
// from its title down, one screenful at a time, ending with its last row at the bottom). It holds
// while the agents build what is on screen, and never moves on while something it would push out of
// view is still being built; the hold ends after SNAP_MAX_HOLD at the latest.
export function followWork(id) {
  const pieces = $$("[data-b]").filter(el => !el.closest(".nav"));
  const band = () => {
    const top = $(".nav").getBoundingClientRect().bottom + 12;
    const bar = $("#agentBar").getBoundingClientRect();
    const bottom = (bar.height ? bar.top : innerHeight - 90) - 12;
    return { top, bottom: Math.max(top + 200, bottom) };
  };
  // where each section's content starts and ends (its first and last child, without the padding)
  const sections = () => [...$$("main section[id]").filter(el => el.id !== "home"), $(".footer")].map(el => {
    const kids = [...el.children].filter(k => k.getBoundingClientRect().height > 0);
    const first = rel(kids[0] || el), last = rel(kids[kids.length - 1] || el);
    return { top: first.y, bottom: last.y + last.h };
  });
  // every place the scroll may rest, top to bottom: a section that fits is centred; a taller one is
  // shown from its title down, one screenful at a time, ending with its last row at the bottom
  const stops = () => {
    const { top, bottom } = band(), room = bottom - top, out = [];
    for (const sec of sections()) {
      const h = sec.bottom - sec.top;
      if (h <= room) { out.push(sec.top + h / 2 - (top + room / 2)); continue; }
      const last = sec.bottom - bottom + 8;
      for (let y = sec.top - top; y < last - 40; y += room - 60) out.push(y);
      out.push(last);
    }
    return out.map(y => Math.round(Math.max(0, Math.min(maxScroll(), y)))).sort((x, y) => x - y);
  };
  // everything visible on this screen is built (and nobody is still working on it)
  const screenDone = () => {
    const top = scrollY + 60, bottom = scrollY + innerHeight - 90;
    return pieces.every(el => {
      if (!el.classList.contains("pending") && !active.has(el)) return true;
      if (!active.has(el) && !onScreen(el)) return true; // peeking in at the bottom: the next snap brings it in
      const r = rel(el);
      return r.y + r.h < top || r.y > bottom;
    });
  };
  let leg = null, holdStart = performance.now();

  const step = now => {
    if (id !== runId) return;
    if (!leg) {
      const held = now - holdStart;
      const { top } = band();
      // (a stop only a nudge away, from a section growing as it is built, isn't worth a snap)
      let next = stops().find(y => y > scrollY + 45);
      if (next === undefined && scrollY < maxScroll() - 2) next = maxScroll();
      // anything being built, or ready to be built, that the next snap would push up out of view
      const blocked = next !== undefined && pieces.some(el => {
        if (!active.has(el) && !(el.classList.contains("pending") && onScreen(el))) return false;
        const r = rel(el);
        return r.y + r.h > scrollY + top - 20 && r.y < next + top - 4;
      });
      if (held < SNAP_MIN_HOLD || (held < SNAP_MAX_HOLD && (!screenDone() || blocked))) {
        followRaf = requestAnimationFrame(step);
        return;
      }
      if (next === undefined) return; // reached the footer
      leg = { from: scrollY, to: next, t0: now };
    }
    const t = Math.min(1, (now - leg.t0) / GLIDE);
    scrollInstant(leg.from + (leg.to - leg.from) * ease(t));
    if (t >= 1) {
      leg = null;
      holdStart = now;
    }
    followRaf = requestAnimationFrame(step);
  };
  followRaf = requestAnimationFrame(step);
}
export const stopFollowing = () => cancelAnimationFrame(followRaf);

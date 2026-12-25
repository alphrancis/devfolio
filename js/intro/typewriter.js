import { $$ } from "../utils/dom.js";
import { sleep } from "../utils/timing.js";
import { travel } from "./cursor.js";

/* ---- typewriter text ----
   Every text node inside a [data-b] piece becomes
   <span class="tw"><span class="tw-on">typed</span><span class="tw-off">not yet typed</span></span>
   The untyped part is invisible but keeps its space, so boxes are drawn at the final size. */
export function prepText() {
  $$("[data-b]").forEach(el => (el.__tw = []));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n =>
      n.nodeValue.trim() && n.parentElement.closest("[data-b]") && !n.parentElement.closest(".tw")
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const owner = n.parentElement.closest("[data-b]");
    const tw = document.createElement("span");
    tw.className = "tw";
    tw.full = n.nodeValue.replace(/\s+/g, " ");
    tw.append(document.createElement("span"), document.createElement("span"));
    tw.firstChild.className = "tw-on";
    tw.lastChild.className = "tw-off";
    setTw(tw, tw.full, "");
    n.replaceWith(tw);
    owner.__tw.push(tw);
  });
}
export function setTw(tw, on, off) {
  tw.firstChild.textContent = on;
  tw.lastChild.textContent = off;
}
// change a text from code, whether or not it has been split up by prepText
export function writeText(el, text) {
  const tw = el.querySelector(".tw");
  if (!tw) { el.textContent = text; return; }
  tw.full = text;
  setTw(tw, text, "");
}
export const fillText = el => el.__tw.forEach(t => setTw(t, t.full, ""));
export const blankText = el => el.__tw.forEach(t => setTw(t, "", t.full));

// where the typing caret is right now (page coordinates)
function caretPos(tw) {
  const on = tw.firstChild.getClientRects();
  let r = on[on.length - 1];
  if (r && r.width) return { x: r.right + scrollX, y: r.top + scrollY + r.height * 0.55 };
  r = tw.lastChild.getClientRects()[0] || tw.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY + r.height * 0.55 };
}

export async function typeText(c, tw, id) {
  const text = tw.full, n = text.length;
  tw.style.setProperty("--c", c.color);
  tw.classList.add("typing");
  const p0 = caretPos(tw);
  await c.move(p0.x, p0.y, travel(c, p0.x, p0.y) * 0.6, id);
  const per = Math.max(14, Math.min(60, 700 / n)); // long text types faster
  const step = per < 18 ? 2 : 1;
  try {
    for (let i = 0; i < n;) {
      i = Math.min(n, i + step);
      while (i < n && text[i - 1] === " " && text[i] === " ") i++;
      setTw(tw, text.slice(0, i), text.slice(i));
      const p = caretPos(tw);
      c.set(p.x, p.y);
      await sleep(per, id);
    }
  } finally {
    tw.classList.remove("typing");
  }
}

// How an agent builds one piece: from scratch, or by copying a finished one.
import { $, $$, rel, textRel, grow, offScreen } from "../utils/dom.js";
import { sleep, tween } from "../utils/timing.js";
import { fx, done } from "./state.js";
import { travel } from "./cursor.js";
import { placeSel, makeSel, dropSel } from "./selection.js";
import { setTw, fillText, typeText } from "./typewriter.js";
import { heroPhoto, artStart } from "./portrait.js";

// the first piece of its group, or (data-from) a given project card to copy from
export const groupSource = el =>
  el.dataset.from != null ? $$(".card")[+el.dataset.from] : $(`[data-group="${el.dataset.group}"]`);
// an original is ready to copy once it and every piece inside it are finished
export const copyReady = src => done.has(src) && [...src.querySelectorAll("[data-b]")].every(x => done.has(x));

export function reveal(el) {
  fillText(el);
  el.classList.remove("pending");
  if (el === heroPhoto) artStart();
}

// draw a box: click the top-left corner, drag to the bottom-right
async function drawBox(c, r, id) {
  await c.move(r.x, r.y, travel(c, r.x, r.y), id);
  await c.click(id);
  const s = makeSel(c.color, { x: r.x, y: r.y, w: 0, h: 0 }, "0 × 0");
  const label = s.querySelector("em");
  await tween(500, e => {
    const w = r.w * e, h = r.h * e;
    placeSel(s, { x: r.x, y: r.y, w, h });
    label.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    c.set(r.x + w, r.y + h);
  }, id);
  return s;
}

// box first, tap it, then type every text inside
async function buildFresh(c, el, id) {
  const r = grow(el.dataset.b === "text" ? textRel(el) : rel(el), 4);
  const s = await drawBox(c, r, id);
  await c.click(id);
  el.classList.remove("pending"); // shows the shell (background, borders); text is still blank
  try {
    for (const tw of el.__tw) await typeText(c, tw, id);
  } finally {
    dropSel(s);
  }
}

// which part of a project card a text sits in, e.g. "badge1" (its second button)
function partOf(t) {
  const part = t.closest(".card-pill, .card-icon, .card-title, .card-desc, .badge");
  const parts = part ? [...part.closest(".card").querySelectorAll("." + part.classList[0])] : [];
  return part ? part.classList[0] + parts.indexOf(part) : "";
}
// pairs every text in the copy with the text it replaces from the original: [new, old]
function pairText(src, el) {
  if (el.dataset.from == null) return el.__tw.map((t, i) => [t, src.__tw[i]]);
  // a whole card copies all the text inside its original, nested pieces included, matched part by
  // part (label, icon, title, text, buttons) so a logo without letters doesn't shift the rest
  const bins = {}, seen = {};
  src.querySelectorAll(".tw").forEach(t => (bins[partOf(t)] ||= []).push(t));
  return el.__tw.map(t => {
    const k = partOf(t), i = (seen[k] = (seen[k] ?? -1) + 1);
    return [t, (bins[k] || [])[i]];
  });
}

// copy the first piece of the group, paste it here, then retype what's different
async function buildCopy(c, src, el, id) {
  while (!copyReady(src)) await sleep(60, id);
  const sr = rel(src), tr = rel(el);
  // the original on screen? copy it there. Scrolled away (e.g. stacked cards on a phone)?
  // the agent already has it on its clipboard: it pastes from just above the new spot,
  // so the agent never works off screen.
  const seen = sr.y >= scrollY + 50 && sr.y + Math.min(sr.h, innerHeight * 0.5) <= scrollY + innerHeight - 90;
  if (seen) {
    const grab = { x: sr.x + sr.w * 0.5, y: sr.y + sr.h * 0.5 };
    await c.move(grab.x, grab.y, travel(c, grab.x, grab.y), id);
    const s1 = makeSel(c.color, grow(sr, 4));
    c.say("Copy");
    await c.click(id);
    await sleep(200, id);
    dropSel(s1);
  }
  const from = seen ? { x: sr.x, y: sr.y } : { x: tr.x, y: Math.max(scrollY + 70, tr.y - 140) };

  // the copy follows the cursor to its new spot
  const ghost = src.cloneNode(true);
  ghost.removeAttribute("data-b");
  ghost.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
  ghost.classList.remove("pos-c", "pos-l", "pos-r", "pos-b"); // a card's ghost lies flat
  ghost.classList.add("mp-ghost");
  ghost.style.setProperty("--c", c.color);
  Object.assign(ghost.style, { left: from.x + "px", top: from.y + "px", width: sr.w + "px", height: sr.h + "px" });
  fx.appendChild(ghost);
  c.say("Paste");
  try {
    if (!seen) await c.move(from.x + sr.w * 0.5, from.y + sr.h * 0.5, travel(c, from.x, from.y), id);
    await tween(Math.min(900, Math.max(450, Math.hypot(tr.x - from.x, tr.y - from.y) * 0.8)), e => {
      const x = from.x + (tr.x - from.x) * e, y = from.y + (tr.y - from.y) * e;
      ghost.style.left = x + "px";
      ghost.style.top = y + "px";
      c.set(x + sr.w * 0.5, y + sr.h * 0.5);
    }, id);
    await c.click(id);
  } finally {
    ghost.remove();
    c.say("");
  }

  // pasted: it shows the original's text until the agent edits it
  const pairs = pairText(src, el);
  pairs.forEach(([t, s]) => setTw(t, s ? s.full : "", s ? "" : t.full));
  el.classList.add("no-fade");
  el.classList.remove("pending");
  const box = makeSel(c.color, grow(rel(el), 4));
  try {
    for (const [t, s] of pairs) {
      if (s && s.full === t.full) continue; // same text, nothing to edit
      if (s) { // select the old text, then type over it
        const r = t.firstChild.getBoundingClientRect();
        await c.move(r.right + scrollX, r.top + scrollY + r.height * 0.55, 220, id);
        t.style.setProperty("--c", c.color);
        t.classList.add("sel");
        await c.click(id);
        await sleep(180, id);
        t.classList.remove("sel");
      }
      setTw(t, "", t.full);
      await typeText(c, t, id);
    }
  } finally {
    dropSel(box);
    el.classList.remove("no-fade");
  }
}

export async function buildEl(c, el, id) {
  if (offScreen(el)) { reveal(el); return; } // e.g. the closed mobile menu
  const src = el.dataset.b === "copy" ? groupSource(el) : el;
  if (src !== el) await buildCopy(c, src, el, id);
  else await buildFresh(c, el, id);
}

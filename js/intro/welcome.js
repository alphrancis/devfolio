// WELCOME: a crowd of white cursors forms the word, then some of them stay as the builders.
import { COLORS } from "../config.js";
import { sleep, real } from "../utils/timing.js";
import { fx } from "./state.js";
import { Cursor } from "./cursor.js";
import { status } from "./agent-bar.js";
import { wordStrokes, strokePoints } from "./letters.js";

export async function welcome(id, count) {
  const W = document.documentElement.clientWidth, HH = innerHeight, small = W < 700;
  const { strokes, w, h } = wordStrokes("WELCOME", W * (small ? 0.86 : 0.72), small ? 84 : Math.min(HH * 0.3, 210));
  const pts = strokePoints(strokes, Math.max(small ? 7 : 11, h * 0.085));
  const ox = (W - w) / 2, oy = scrollY + (HH - h) / 2 - HH * 0.04;
  const cx = ox + w / 2, cy = oy + h / 2, far = Math.hypot(W, HH) * 0.7;

  // every cursor gets a spot on the letters; the arrow tip sits on the spot
  const crowd = pts.map(p => {
    const a = Math.random() * Math.PI * 2;
    const c = new Cursor(fx, "#ffffff", cx + Math.cos(a) * far, cy + Math.sin(a) * far);
    c.el.classList.add(small ? "tiny" : "mini");
    c.home = { x: ox + p.x, y: oy + p.y };
    return c;
  });
  status("Agents assembling…", 0);
  await sleep(real(600), id); // a quiet beat before anything moves
  // they swarm in from all sides and settle into the letters, left to right
  await Promise.all(crowd.map(c =>
    sleep(real(((c.home.x - ox) / w) * 700 + Math.random() * 250), id)
      .then(() => c.move(c.home.x, c.home.y, real(1000 + Math.random() * 250), id))
  ));
  status(`WELCOME · ${count} agents assigned`, 0);
  await sleep(real(1400), id);

  // some of them stay as the builders (spread across the word), the rest fly off
  const n = Math.min(count, crowd.length);
  const agents = Array.from({ length: n }, (_, k) => crowd[Math.floor((k + 0.5) * crowd.length / n)]);
  agents.forEach((c, i) => {
    c.color = COLORS[i % COLORS.length];
    c.el.style.setProperty("--c", c.color);
    c.el.classList.remove("mini", "tiny");
  });
  await Promise.all(crowd.filter(c => !agents.includes(c)).map(c => {
    const a = Math.atan2(c.y - cy, c.x - cx) + (Math.random() - 0.5) * 0.5;
    c.el.classList.add("gone");
    return c.move(c.x + Math.cos(a) * far, c.y + Math.sin(a) * far, real(800 + Math.random() * 300), id)
      .then(() => c.el.remove());
  }));
  return agents;
}

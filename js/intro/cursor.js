// An agent: a coloured arrow that moves, clicks and can show a small label.
import { sleep, tween } from "../utils/timing.js";

const ARROW = '<svg viewBox="0 0 24 24"><path d="M4 2.5 19.5 11l-7.1 1.9-3.2 6.9Z"/></svg>';

export class Cursor {
  constructor(parent, color, x, y) {
    this.el = document.createElement("div");
    this.el.className = "mp-cursor";
    this.el.style.setProperty("--c", color);
    this.el.innerHTML = ARROW + "<em></em>";
    this.tag = this.el.querySelector("em");
    parent.appendChild(this.el);
    this.color = color;
    this.set(x, y);
  }
  set(x, y) {
    this.x = x; this.y = y;
    this.el.style.transform = `translate(${x}px, ${y}px)`;
  }
  move(x, y, ms, id) {
    const sx = this.x, sy = this.y;
    return tween(ms, e => this.set(sx + (x - sx) * e, sy + (y - sy) * e), id);
  }
  async click(id) {
    this.el.classList.add("press");
    await sleep(150, id);
    this.el.classList.remove("press");
  }
  say(text) { // little label next to the cursor, e.g. "Copy" / "Paste"
    this.tag.textContent = text || "";
    this.tag.classList.toggle("show", !!text);
  }
}

// how long a move takes, from its distance
export const travel = (c, x, y) => Math.min(800, Math.max(250, Math.hypot(x - c.x, y - c.y) * 0.7));

// The selection box agents draw around a piece (Figma style).
import { fx } from "./state.js";

export function placeSel(s, r) {
  Object.assign(s.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
}
export function makeSel(color, r, label) {
  const s = document.createElement("div");
  s.className = "mp-sel";
  s.style.setProperty("--c", color);
  s.innerHTML = "<i></i><i></i><i></i><i></i>" + (label != null ? "<em></em>" : "");
  if (label != null) s.querySelector("em").textContent = label;
  fx.appendChild(s);
  placeSel(s, r);
  return s;
}
export function dropSel(s) {
  s.classList.add("fade");
  setTimeout(() => s.remove(), 400);
}

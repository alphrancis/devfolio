import { $ } from "../utils/dom.js";

/* ---- progress shown in the agent bar ---- */
const abText = $("#abText");
const abFill = $("#abFill");
export const abDeploy = $("#abDeploy");
const SECTION_NAMES = { home: "hero", work: "projects", awards: "awards", about: "about", journey: "journey", contact: "contact" };
export function areaName(el) {
  if (el.closest(".nav")) return "nav bar";
  if (el.closest(".footer")) return "footer";
  const sec = el.closest("section");
  return (sec && SECTION_NAMES[sec.id]) || "page";
}
export function status(text, fraction) {
  abText.textContent = text;
  if (fraction != null) abFill.style.width = Math.round(fraction * 100) + "%";
}
export function resetBar() {
  abFill.style.width = "0";
  abDeploy.textContent = "Deploy";
  abDeploy.classList.remove("done", "press");
}

// The ALL PROJECTS button: spreads the deck of project cards into tiles, and gathers them again.
import { $, $$, reduceMotion } from "../utils/dom.js";
import { writeText } from "../intro/typewriter.js";
import { cardsBox, isSwapping } from "./project-cards.js";

const button = $("#allProjects");
let moving = [];

function setTiles(on) {
  cardsBox.classList.toggle("tiles", on);
  button.setAttribute("aria-expanded", on);
  writeText(button.querySelector(".all-label"), on ? "SHOW LESS" : "ALL PROJECTS");
  writeText(button.querySelector(".all-arrow"), on ? "←" : "→");
}

// where a card sits in the page flow, and how the deck has moved it from there
const measure = card => {
  const s = getComputedStyle(card);
  return {
    x: card.offsetLeft + card.offsetWidth / 2, y: card.offsetTop + card.offsetHeight / 2, w: card.offsetWidth,
    transform: s.transform === "none" ? "" : s.transform, opacity: s.opacity, filter: s.filter,
  };
};

button.addEventListener("click", () => {
  if (cardsBox.classList.contains("flat") || isSwapping()) return; // still being built, or mid-flip
  const cards = $$(".card");
  moving.forEach(a => a.cancel());
  cards.forEach(c => (c.style.transition = "none"));
  const from = cards.map(measure);
  setTiles(!cardsBox.classList.contains("tiles"));
  const to = cards.map(measure);
  // each card glides from its old place to its new one
  moving = reduceMotion ? [] : cards.map((c, i) => {
    const a = from[i], b = to[i];
    return c.animate([
      { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) ${a.transform} scale(${a.w / b.w})`, opacity: a.opacity, filter: a.filter },
      { transform: b.transform || "none", opacity: b.opacity, filter: b.filter },
    ], { duration: 650, delay: i * 25, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
  });
  void cardsBox.offsetWidth;
  cards.forEach(c => (c.style.transition = ""));
});

// Back to the deck, for a new build
export function resetTiles() {
  moving.forEach(a => a.cancel());
  setTiles(false);
}

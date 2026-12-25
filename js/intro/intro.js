// Starts, skips, replays and ends the build intro.
import { $, $$, scrollInstant } from "../utils/dom.js";
import { ABORT, runId, newRun } from "../utils/timing.js";
import { cardsBox, fanCards } from "../page/project-cards.js";
import { resetTiles } from "../page/project-tiles.js";
import { resetCerts } from "../page/certificates.js";
import { revealOnScroll } from "../page/reveal.js";
import { fx, done, active } from "./state.js";
import { blankText } from "./typewriter.js";
import { resetBar } from "./agent-bar.js";
import { artReset } from "./portrait.js";
import { reveal } from "./build-actions.js";
import { stopFollowing } from "./auto-scroll.js";
import { build } from "./crew.js";

function setup() {
  document.body.classList.add("intro");
  fx.innerHTML = "";
  fx.style.height = document.documentElement.scrollHeight + "px";
  resetBar();
  done.clear();
  artReset();
  resetCerts();
  resetTiles();
  cardsBox.classList.add("flat");
  $$(".rise, .enter").forEach(el => el.classList.remove("rise", "enter"));
  document.body.classList.add("no-anim"); // hide pieces instantly, no fade-out flash
  $$("[data-b]").forEach(el => {
    el.classList.add("pending");
    blankText(el);
  });
  void document.body.offsetWidth;
  document.body.classList.remove("no-anim");
}

// Ends the intro: shows everything and removes every agent from the page
export function finish(skipped = false) {
  newRun();
  active.clear();
  stopFollowing();
  fx.innerHTML = "";
  fx.style.height = "0";
  $$(".tw.typing, .tw.sel").forEach(t => t.classList.remove("typing", "sel"));
  $$("[data-b]").forEach(reveal);
  fanCards();
  document.body.classList.remove("intro");
  // skipped part-way? the hero eases in, piece after piece
  if (skipped) $$("#home [data-b]").forEach((el, i) => { el.style.animationDelay = Math.min(i, 12) * 0.05 + "s"; el.classList.add("rise"); });
  revealOnScroll();
}

export function runIntro() {
  const id = newRun();
  scrollInstant(0);
  setup();
  build(id).then(() => { if (id === runId) finish(); }).catch(e => {
    if (e !== ABORT) { console.error(e); finish(); }
  });
}

$("#skipBtn").addEventListener("click", () => finish(document.body.classList.contains("intro")));
$("#replayBtn").addEventListener("click", runIntro);

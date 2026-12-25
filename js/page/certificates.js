// Certificates: an endless strip that glides past. Pointing at a certificate stops the strip and brings
// that one to the middle in colour.
import { $, $$, reduceMotion } from "../utils/dom.js";
import { writeText } from "../intro/typewriter.js";

const SECONDS_PER_CERT = 4; // how long the strip takes to move on by one certificate
const STEP = 1.03;          // distance between two certificates, in certificate widths
const SHOWN_SCALE = 1.3;    // size of the one in colour

const stage = $("#certs"), certs = $$("#certs .cert"), n = certs.length;
let offset = 0;        // how far the strip has moved, in certificates: 2.5 is halfway between the 3rd and 4th
let shown = null;      // the one in colour, if any
let hovering = false;
let pausedUntil = 0;   // the strip stands still until then (after hovering, or an arrow click)

const building = () => document.body.classList.contains("intro");
const wrap = i => ((i % n) + n) % n;

// where a certificate is, counted from the middle; past the end it comes back in on the other side
function placeOf(i) {
  const d = wrap(i - offset);
  return d > n / 2 ? d - n : d;
}
const scaleAt = d => 1 - 0.12 * Math.min(1, Math.abs(d));

let captioned = -1;
function render() {
  certs.forEach((el, i) => {
    const d = placeOf(i), up = i === shown;
    el.classList.toggle("show", up);
    el.style.visibility = up || Math.abs(d) < 2 ? "" : "hidden";
    el.style.setProperty("--x", up ? "0%" : d * STEP * 100 + "%");
    el.style.setProperty("--s", up ? SHOWN_SCALE : scaleAt(d));
    el.style.setProperty("--o", up ? 1 : 1 - 0.45 * Math.min(1, Math.abs(d)));
  });
  const i = shown ?? wrap(Math.round(offset));
  if (i === captioned) return;
  captioned = i;
  writeText($("#certTitle"), certs[i].dataset.title);
  writeText($("#certBy"), certs[i].dataset.by);
  writeText($("#certCount"), `${String(i + 1).padStart(2, "0")} / ${n}`);
}

function pause(ms) {
  pausedUntil = performance.now() + ms;
  stage.classList.remove("gliding"); // from here on, changes ease into place
}

function flip(by) {
  if (building()) return;
  pause(2500);
  offset = Math.round(offset) + by;
  shown = null;
  render();
}

function show(i) {
  if (i === shown || building()) return;
  pause(800);
  shown = i;
  render();
}

// Back to the first certificate, for a new build
export function resetCerts() {
  pause(0);
  offset = 0;
  shown = null;
  render();
}

// The certificate in the strip at this spot, or null. It goes by position, not by element, because the
// one you point at has moved away to the middle.
function certAt(clientX) {
  const r = stage.getBoundingClientRect(), w = certs[0].offsetWidth;
  const x = (clientX - r.left - r.width / 2) / w;
  const i = certs.findIndex((_, k) => Math.abs(x - placeOf(k) * STEP) <= STEP / 2);
  return i < 0 ? null : i;
}

stage.addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  hovering = true;
  show(certAt(e.clientX));
});
stage.addEventListener("pointerleave", e => {
  if (e.pointerType === "touch") return;
  hovering = false;
  show(null);
});

// touch: swipe to move along, tap one to see it in colour (tap again to put it back)
let downX = 0;
stage.addEventListener("pointerdown", e => { downX = e.clientX; });
stage.addEventListener("pointerup", e => {
  if (e.pointerType !== "touch") return;
  const dx = e.clientX - downX;
  if (Math.abs(dx) > 40) flip(dx < 0 ? 1 : -1);
  else show(shown === null ? certAt(e.clientX) : null);
});

stage.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") flip(1);
  if (e.key === "ArrowLeft") flip(-1);
});
$("#certPrev").addEventListener("click", () => flip(-1));
$("#certNext").addEventListener("click", () => flip(1));

// the endless glide
const foot = $(".cert-nav");
let last = 0;
function glide(now) {
  const dt = Math.min(100, now - last) / 1000; // (a hidden tab doesn't make it leap ahead)
  last = now;
  const busy = hovering || shown !== null || now < pausedUntil || foot.matches(":hover") || stage.matches(":focus-visible");
  if (!busy && !building()) {
    stage.classList.add("gliding");
    offset = wrap(offset + dt / SECONDS_PER_CERT);
    render();
  }
  requestAnimationFrame(glide);
}
if (!reduceMotion) requestAnimationFrame(glide);
render();

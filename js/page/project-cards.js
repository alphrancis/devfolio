import { $, $$, reduceMotion } from "../utils/dom.js";

/* ---- project cards: side by side while being built, then they fan out ---- */
export const cardsBox = $("#cards");
const isDeck = () => !cardsBox.classList.contains("flat") && !cardsBox.classList.contains("tiles");
export function fanCards() {
  if (!cardsBox.classList.contains("flat")) return;
  const cards = $$(".card");
  const box = c => ({ x: c.offsetLeft + c.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2, w: c.offsetWidth });
  const first = cards.map(box);
  cards.forEach(c => (c.style.transition = "none"));
  cardsBox.classList.remove("flat");
  // start each card where it was, then let it glide into its fanned spot
  cards.forEach((c, i) => {
    const last = box(c);
    c.style.transform = `translate(${first[i].x - last.x}px, ${first[i].y - last.y}px) scale(${first[i].w / last.w})`;
  });
  void cardsBox.offsetWidth;
  cards.forEach((c, i) => {
    c.style.transition = `transform .9s cubic-bezier(.2, .8, .2, 1) ${i === 1 ? 0 : 0.12}s, filter .6s, opacity .5s`;
    c.style.transform = "";
  });
  setTimeout(() => cards.forEach(c => (c.style.transition = "")), 1300);
}

// Project cards sit in a ring, like a hand of cards: the picked card swings out
// and comes to the front, the old front card drops back to the other side, and
// the last one slides round behind them. Click, tap, Enter or Space all work.
const SLOTS = ["pos-c", "pos-r", "pos-l"]; // (more than three cards: the rest wait behind)
let swapping = false;
export const isSwapping = () => swapping;
function pickCard(card) {
  if (swapping || !isDeck() || card.classList.contains("pos-c")) return;
  swapping = true;
  const cards = $$(".card"), n = cards.length, c = cards.indexOf(card);
  const front = $(".card.pos-c");
  const from = card.classList.contains("pos-l") ? -1 : 1; // the side it comes from
  const startOf = new Map(cards.map(el => [el, getComputedStyle(el).transform]));

  // new slots, measured without transitions so we know where everything lands
  cards.forEach(el => (el.style.transition = "none"));
  cards.forEach((el, j) => {
    const d = (j - c + n) % n;
    el.classList.remove("pos-c", "pos-l", "pos-r", "pos-b");
    el.classList.add(d < 2 ? SLOTS[d] : d === n - 1 ? "pos-l" : "pos-b");
  });
  const endOf = new Map(cards.map(el => [el, getComputedStyle(el).transform]));

  const ms = reduceMotion ? 1 : 850;
  const opts = { duration: ms, easing: "cubic-bezier(.45, 0, .2, 1)" };
  const anims = cards.map(el => {
    const from0 = startOf.get(el), to = endOf.get(el);
    let mid;
    if (el === card) mid = `translate(${from * 92}%, -18px) rotate(${from * 5}deg) scale(1)`;      // swings out, then in
    else if (el === front) mid = `translate(${-from * 30}%, 64px) rotate(${-from * 7}deg) scale(.9)`; // dips back
    else mid = `translate(0, 54px) rotate(0deg) scale(.82)`;                                       // slides round behind
    return el.animate([{ transform: from0 }, { transform: mid, offset: 0.45 }, { transform: to }], opts);
  });
  card.style.zIndex = 2; front.style.zIndex = 3;
  // once the picked card is clear of the old front card, it goes on top (on the animation's own clock)
  const raise = () => {
    if (anims[c].playState === "finished" || anims[c].currentTime >= ms * 0.4) { card.style.zIndex = 4; front.style.zIndex = 2; }
    else requestAnimationFrame(raise);
  };
  requestAnimationFrame(raise);
  Promise.all(anims.map(a => a.finished.catch(() => {}))).then(() => {
    cards.forEach(el => { el.style.zIndex = ""; el.style.transition = ""; });
    swapping = false;
  });
}
// the ❮ ❯ arrows on the front card's label flip to the previous / next card
$$(".card-pill i").forEach(arrow => {
  arrow.addEventListener("click", e => {
    const card = arrow.closest(".card");
    if (!isDeck() || !card.classList.contains("pos-c")) return;
    e.stopPropagation();
    const target = $(arrow.textContent.trim() === "❮" ? ".card.pos-l" : ".card.pos-r");
    if (target) pickCard(target);
  });
});
$$(".card").forEach(card => {
  card.addEventListener("click", e => {
    if (!isDeck() || card.classList.contains("pos-c")) return;
    e.preventDefault(); // a click on a back card picks it, it doesn't follow its links
    pickCard(card);
  });
  card.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target === card) { e.preventDefault(); pickCard(card); }
  });
});

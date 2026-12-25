// Demo videos on project cards: the hover preview plays by itself, and any [data-demo] link
// (the preview, or the "Watch the demo" button) opens the video large, with controls.
import { $, $$, reduceMotion } from "../utils/dom.js";
import { cardsBox } from "./project-cards.js";

const dialog = $("#demo"), player = $("#demo video");
// only the front card of the deck is live; in the tile view every card is
const isFront = card => cardsBox.classList.contains("tiles") || (card.classList.contains("pos-c") && !cardsBox.classList.contains("flat"));

$$(".card-preview video").forEach(video => {
  const card = video.closest(".card");
  const play = () => {
    if (reduceMotion || dialog.open || !isFront(card) || !video.paused) return;
    video.play().catch(() => {}); // (paused again before it loaded)
  };
  card.addEventListener("pointermove", play);
  card.addEventListener("focus", play);
  card.addEventListener("pointerleave", () => video.pause());
  card.addEventListener("blur", () => video.pause());
});

$$("[data-demo]").forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    if (!isFront(link.closest(".card"))) return; // the click only brings the card to the front
    $$(".card-preview video").forEach(v => v.pause());
    player.src = link.href;
    dialog.showModal();
    player.play().catch(() => {});
  });
});

dialog.addEventListener("click", e => {
  if (e.target === dialog || e.target.closest(".demo-close")) dialog.close();
});
dialog.addEventListener("close", () => player.pause());

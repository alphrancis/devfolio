import { $, reduceMotion } from "../utils/dom.js";

/* ---- hero portrait: the photo drawn as a halftone ----
   The photo is shrunk to COLS x ROWS; every cell becomes one dot whose size and shade follow the
   photo's brightness there (dark hair -> small dim dots, white shirt -> big bright dots). The dots near
   the top catch a little extra light from the glowing word behind. Once the agents have drawn the
   portrait's box, the dots print row by row, top to bottom. */
const heroDots = $("#heroDots");
export const heroPhoto = $(".hero-photo");
const ART_SRC = "images/profile.png";
const COLS = 120;
const CROP = { top: 0.03, bottom: 1 }; // part of the photo to draw
let dots = [], ROWS = 0, artState = "idle", artToken = 0, shownRows = 0;
const artCtx = heroDots.getContext("2d");

function sizeArt() {
  if (!ROWS) return;
  const w = heroPhoto.clientWidth, cell = w / COLS, dpr = Math.min(2, devicePixelRatio || 1);
  heroDots.style.height = ROWS * cell + "px";
  heroDots.width = Math.round(w * dpr);
  heroDots.height = Math.round(ROWS * cell * dpr);
  artCtx.setTransform(dpr * cell, 0, 0, dpr * cell, 0, 0); // draw in cell units
  paintRows(0, shownRows, shownRows);
}

// draws rows [from, to); rows close to the print head grow in
function paintRows(from, to, head) {
  artCtx.clearRect(0, from, COLS, to - from + 1);
  for (let y = Math.max(0, from); y < Math.min(ROWS, to); y++) {
    const grow = Math.min(1, (head - y) / 6);
    for (const [x, r, g, a] of dots[y]) {
      artCtx.fillStyle = `rgba(${g},${g},${g},${a})`;
      artCtx.beginPath();
      artCtx.arc(x + 0.5, y + 0.5, r * grow, 0, Math.PI * 2);
      artCtx.fill();
    }
  }
}

// how solid a dot is: the portrait fades out at its sides and towards the bottom (x and y from 0 to 1)
function edgeFade(x, y) {
  const clamp = v => Math.min(1, Math.max(0, v));
  return clamp(Math.min(x, 1 - x) / 0.14) * clamp((0.96 - y) / 0.26);
}

function loadArt() {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const sy = img.height * CROP.top, sh = img.height * (CROP.bottom - CROP.top);
      ROWS = Math.round(COLS * (sh / img.width));
      // shrink in halves for a clean average, then to the final grid
      let src = document.createElement("canvas"), w = img.width, h = sh;
      src.width = w; src.height = h;
      src.getContext("2d").drawImage(img, 0, sy, img.width, sh, 0, 0, w, h);
      while (w / 2 > COLS * 1.5) {
        const next = document.createElement("canvas");
        next.width = Math.round(w / 2); next.height = Math.round(h / 2);
        const g = next.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.drawImage(src, 0, 0, next.width, next.height);
        src = next; w = next.width; h = next.height;
      }
      const cv = document.createElement("canvas");
      cv.width = COLS; cv.height = ROWS;
      const g = cv.getContext("2d", { willReadFrequently: true });
      g.imageSmoothingQuality = "high";
      g.drawImage(src, 0, 0, COLS, ROWS);
      const d = g.getImageData(0, 0, COLS, ROWS).data;
      const N = COLS * ROWS, lum = new Float32Array(N), vals = [];
      for (let i = 0; i < N; i++) {
        const j = i * 4;
        lum[i] = (0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]) * (d[j + 3] / 255);
        if (d[j + 3] > 100) vals.push(lum[i]);
      }
      vals.sort((x, y) => x - y);
      const lo = vals[Math.floor(vals.length * 0.01)] || 0, hi = vals[Math.floor(vals.length * 0.995)] || 255;
      dots = [];
      for (let y = 0; y < ROWS; y++) {
        const row = [];
        const light = 1 + 0.08 * Math.max(0, 1 - y / (ROWS * 0.45)); // faintly top-lit by the word
        for (let x = 0; x < COLS; x++) {
          const fade = edgeFade((x + 0.5) / COLS, (y + 0.5) / ROWS);
          if (fade < 0.01) continue;
          const i = y * COLS + x;
          if (d[i * 4 + 3] < 60) continue; // background
          const t = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo || 1)));
          row.push([x, (0.12 + 0.88 * Math.sqrt(t)) * 0.525, Math.min(255, Math.round((70 + 185 * t) * light)), fade.toFixed(3)]);
        }
        dots.push(row);
      }
      sizeArt();
      res();
    };
    img.onerror = () => res();
    img.src = ART_SRC;
  });
}
const artReady = loadArt();

export function artReset() {
  artToken++;
  artState = "idle";
  shownRows = 0;
  artCtx.clearRect(0, 0, COLS, ROWS + 1);
}

export async function artStart() {
  if (artState !== "idle") return;
  artState = "drawing";
  const token = ++artToken;
  await artReady;
  if (token !== artToken) return;
  const finishArt = () => {
    shownRows = ROWS + 6;
    paintRows(0, ROWS, shownRows);
    artState = "done";
  };
  if (reduceMotion || !ROWS) return finishArt();
  const DURATION = 2200;
  const t0 = performance.now();
  await new Promise(res => {
    const step = now => {
      if (token !== artToken) return res();
      const head = Math.min(ROWS + 6, ((now - t0) / DURATION) * (ROWS + 6));
      paintRows(Math.floor(shownRows) - 7, Math.ceil(head), head);
      shownRows = head;
      if (head >= ROWS + 6) return res();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  if (token === artToken) finishArt();
}
addEventListener("resize", sizeArt);
document.fonts.ready.then(sizeArt);

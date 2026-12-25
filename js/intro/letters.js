// The shapes of the WELCOME letters, turned into points for the cursors to stand on.

// Each letter is a few strokes in a box 1 unit tall (x, y), traced in order.
function ellipsePts(cx, cy, rx, ry, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}
const LETTERS = {
  W: { w: 0.9, strokes: [[[0, 0], [0.22, 1], [0.45, 0.32], [0.68, 1], [0.9, 0]]] },
  E: { w: 0.58, strokes: [[[0.58, 0], [0, 0], [0, 1], [0.58, 1]], [[0, 0.5], [0.46, 0.5]]] },
  L: { w: 0.55, strokes: [[[0, 0], [0, 1], [0.55, 1]]] },
  // C opens to the right: start top-right, round the left side, end bottom-right
  C: { w: 0.6, strokes: [ellipsePts(0.33, 0.5, 0.33, 0.5, -Math.PI * 0.3, -Math.PI * 1.7, 28)] },
  O: { w: 0.62, strokes: [ellipsePts(0.31, 0.5, 0.31, 0.5, -Math.PI / 2, Math.PI * 1.5, 40)] },
  M: { w: 0.78, strokes: [[[0, 1], [0, 0], [0.39, 0.62], [0.78, 0], [0.78, 1]]] },
};

export function wordStrokes(word, maxW, maxH) {
  const gap = 0.24;
  const units = [...word].reduce((t, ch) => t + LETTERS[ch].w, 0) + gap * (word.length - 1);
  const size = Math.min(maxW / units, maxH);
  const strokes = [];
  let x = 0;
  for (const ch of word) {
    for (const st of LETTERS[ch].strokes) strokes.push(st.map(([px, py]) => [(x + px) * size, py * size]));
    x += LETTERS[ch].w + gap;
  }
  return { strokes, w: units * size, h: size };
}

// evenly spaced points along every stroke of the word
export function strokePoints(strokes, spacing) {
  const pts = [];
  for (const st of strokes) {
    let need = 0; // distance along the stroke until the next point
    for (let i = 1; i < st.length; i++) {
      const [x0, y0] = st[i - 1], [x1, y1] = st[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      let d = need;
      for (; d <= len; d += spacing) pts.push({ x: x0 + (x1 - x0) * (d / len), y: y0 + (y1 - y0) * (d / len) });
      need = d - len;
    }
    // always cap the stroke's end so corners and tips are sharp
    const [ex, ey] = st[st.length - 1], last = pts[pts.length - 1];
    if (Math.hypot(ex - last.x, ey - last.y) > spacing * 0.45) pts.push({ x: ex, y: ey });
  }
  return pts;
}

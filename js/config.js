// Settings for the build intro: change the numbers here, not in the code that uses them.

// Intro speed: 1 = normal, higher = slower
export const SPEED = 0.5;
// How many agents start the build
export const AGENTS = 14;
// The crew grows when work piles up and shrinks again when it runs dry
export const MAX_AGENTS = 30;
export const MAX_AGENTS_PHONE = 20;
export const MIN_AGENTS = 3;
// One colour per agent; extra agents get a generated colour
export const COLORS = ["#ffffff", "#a3e635", "#ffb020", "#2b7fff", "#22c55e", "#c084fc", "#f472b6", "#2dd4bf",
  "#facc15", "#60a5fa", "#fb7185", "#34d399", "#e879f9", "#fdba74"];

// Auto-scroll: the page snaps from section to section while they are built
export const SNAP_MIN_HOLD = 250;  // ms the scroll rests on each screen, at least
export const SNAP_MAX_HOLD = 9000; // ms at most (a safety net): then it moves on even if that screen isn't finished
export const GLIDE = 500;          // ms for one snap

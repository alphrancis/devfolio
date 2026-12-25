// The crew: agents share one job queue and build the page top to bottom.
//   - they draw a box, tap it, then type the text inside
//   - repeated pieces (cards, rows) are built once, then copied, pasted into place and edited
import { AGENTS, MAX_AGENTS, MAX_AGENTS_PHONE, MIN_AGENTS, COLORS } from "../config.js";
import { $$, isPhone, rel, scrollInstant } from "../utils/dom.js";
import { ABORT, sleep, tween, runId } from "../utils/timing.js";
import { fanCards } from "../page/project-cards.js";
import { fx, done, active } from "./state.js";
import { Cursor } from "./cursor.js";
import { abDeploy, areaName, status } from "./agent-bar.js";
import { heroPhoto, artStart } from "./portrait.js";
import { groupSource, copyReady, buildEl } from "./build-actions.js";
import { onScreen, followWork, stopFollowing } from "./auto-scroll.js";
import { welcome } from "./welcome.js";

// every buildable piece, top to bottom: nav bar first, footer last
// the hero terminal has the most typing, so it goes right after the nav bar: its lines are
// typed while the rest of the hero goes up
function buildOrder() {
  const all = $$("[data-b]");
  const termPieces = all.filter(el => el.closest(".hero-term"));
  return [...all.filter(el => el.closest(".nav")), ...termPieces,
    ...all.filter(el => !el.closest(".nav") && !termPieces.includes(el))];
}

// Runs the whole build. Resolves once the site is live and the page is back at the top.
export async function build(id) {
  await document.fonts.ready;
  await document.fonts.load("100px Anton").catch(() => {});
  if (id !== runId) return;
  // fonts can change the page height: start again from the top with a full-size agent layer
  scrollInstant(0);
  fx.style.height = document.documentElement.scrollHeight + "px";
  const W = innerWidth;

  // the crew draws WELCOME, then all of them share one job queue
  const agents = await welcome(id, AGENTS);
  const queue = buildOrder();
  const total = queue.length;
  const started = new Set();
  let built = 0;

  /* A piece can be started once the scroll has brought it on screen, its parent box is on the
     page, and (for a copy) the original it copies from is finished. Agents never hold a piece
     and wait: each one takes whatever is ready right now, so many pieces go up side by side.
     Pieces in view come first; anything the scroll has already passed is picked up after. */
  const parentOf = el => el.parentElement.closest("[data-b]");
  const ready = el => {
    if (started.has(el) || !onScreen(el)) return false;
    const parent = parentOf(el);
    if (parent && parent.classList.contains("pending")) return false;
    const src = el.dataset.b === "copy" ? groupSource(el) : el;
    return src === el || copyReady(src);
  };
  const inView = el => el.closest(".nav") || rel(el).y + rel(el).h > scrollY + 70;
  const nextPiece = () => queue.find(el => ready(el) && inView(el)) || queue.find(ready);

  // the crew grows when work piles up (up to maxAgents) and shrinks again when it runs dry
  const maxAgents = isPhone() ? MAX_AGENTS_PHONE : MAX_AGENTS;
  const crew = [...agents];
  const workers = [];
  const hire = (c, delay) => {
    const job = work(c, delay);
    job.catch(e => { if (e !== ABORT) console.error(e); }); // skip and replay abort every worker: not an error
    workers.push(job);
  };
  const crewStatus = () => status(`${crew.length} agents on it · ${built}/${total}`, built / total);
  const colorFor = i => COLORS[i] || `hsl(${(i * 53) % 360} 85% 64%)`;
  let spawned = agents.length;

  async function work(c, delay) {
    await sleep(delay, id);
    let idleSince = 0;
    while (started.size < queue.length) {
      const el = nextPiece();
      if (!el) {
        c.busy = false;
        const now = performance.now();
        idleSince ||= now;
        // nothing to do for a while and plenty of hands: this agent clocks out
        if (crew.length > MIN_AGENTS && now - idleSince > 700) {
          crew.splice(crew.indexOf(c), 1);
          crewStatus();
          await c.move(c.x < W / 2 ? -120 : W + 120, c.y, 500, id);
          c.el.remove();
          return;
        }
        // waiting agents ride along with the scroll instead of drifting off the top
        const top = scrollY + 90, bottom = scrollY + innerHeight - 150;
        if (c.y < top || c.y > bottom) c.set(c.x, c.y + ((c.y < top ? top : bottom) - c.y) * 0.25);
        await sleep(40, id);
        continue;
      }
      idleSince = 0;
      c.busy = true;
      started.add(el);
      active.add(el);
      const verb = el.dataset.b === "copy" && groupSource(el) !== el ? "Copying" : "Building";
      status(`${verb} the ${areaName(el)}… · ${crew.length} agents`);
      try { await buildEl(c, el, id); }
      finally { active.delete(el); }
      done.add(el);
      if (el === heroPhoto) artStart();
      if (el.closest("#cards") && !isPhone() && $$("#cards [data-b]").every(x => done.has(x))) fanCards();
      built++;
      crewStatus();
    }
    c.busy = false;
  }

  crewStatus();
  followWork(id);
  agents.forEach((c, i) => hire(c, i * 70)); // agents join one after another

  // a foreman: more pieces ready than free hands -> call in another agent from the side
  while (started.size < queue.length) {
    const backlog = queue.filter(ready).length;
    const free = crew.filter(c => !c.busy).length;
    if (backlog > free && crew.length < maxAgents) {
      const left = Math.random() < 0.5;
      const c = new Cursor(fx, colorFor(spawned++), left ? -40 : W + 40, scrollY + innerHeight * (0.25 + Math.random() * 0.5));
      crew.push(c);
      crewStatus();
      hire(c, 0);
      await sleep(90, id);
    } else {
      await sleep(180, id);
    }
  }
  await Promise.all(workers);
  stopFollowing();
  await deploy(crew, id);
}

// deploy, agents leave, back to the top
async function deploy(crew, id) {
  const W = innerWidth, HH = innerHeight;
  status("Whole site built · deploying…", 1);
  const dr = rel(abDeploy);
  const deployer = crew[Math.min(3, crew.length - 1)];
  const target = dr.w ? { x: dr.x + dr.w / 2, y: dr.y + dr.h / 2 } : { x: W / 2, y: scrollY + HH - 40 };
  await deployer.move(target.x, target.y, 600, id);
  await deployer.click(id);
  abDeploy.classList.add("press");
  await sleep(700, id);
  abDeploy.classList.remove("press");
  abDeploy.classList.add("done");
  abDeploy.textContent = "Live ✓";
  status("✓ Deployed · portfolio is live", 1);

  await Promise.all(crew.map((c, i) =>
    c.move(i % 2 ? W + 120 : -120, scrollY + HH * (0.1 + 0.03 * (i % 28)), 600, id)
  ));
  await sleep(250, id);
  const sy = scrollY;
  await tween(1400, e => scrollInstant(sy * (1 - e)), id);
}

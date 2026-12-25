// Timers and tweens for the intro. Each run has an id: when a new run starts (skip, replay), every
// sleep and tween of the old run rejects with ABORT, which stops its agents.
import { SPEED } from "../config.js";

export const ABORT = Symbol("abort");
export let runId = 0;
export const newRun = () => ++runId;

export const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const sleep = (ms, id) =>
  new Promise((res, rej) => setTimeout(() => (id === runId ? res() : rej(ABORT)), ms * SPEED));
export const tween = (ms, fn, id) =>
  new Promise((res, rej) => {
    ms *= SPEED;
    const start = performance.now();
    const frame = now => {
      if (id !== runId) return rej(ABORT);
      const p = Math.min((now - start) / ms, 1);
      fn(ease(p));
      p < 1 ? requestAnimationFrame(frame) : res();
    };
    requestAnimationFrame(frame);
  });
export const real = ms => ms / SPEED; // the welcome keeps its own pace, whatever the build speed is

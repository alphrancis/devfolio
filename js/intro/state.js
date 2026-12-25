// What the build intro is working on right now, shared by its modules.
import { $ } from "../utils/dom.js";

export const fx = $("#pageFx");    // the page-wide layer the agents, boxes and copies are drawn in
export const done = new Set();     // pieces that are finished
export const active = new Set();   // pieces an agent is building

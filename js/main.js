// Entry point: loads the page's features.
import { $ } from "./utils/dom.js";
import { artStart } from "./intro/portrait.js";
import "./page/nav.js";
import "./page/project-cards.js";
import "./page/contact-form.js";

$("#year").textContent = new Date().getFullYear();
artStart();

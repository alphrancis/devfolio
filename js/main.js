// Entry point: loads the page's features, then starts the build intro.
import { $, reduceMotion } from "./utils/dom.js";
import { prepText } from "./intro/typewriter.js";
import { finish, runIntro } from "./intro/intro.js";
import "./page/nav.js";
import "./page/certificates.js";
import "./page/project-tiles.js";
import "./page/demo-video.js";
import "./page/contact-form.js";

// On refresh the browser would jump back to where you were scrolled, while the agents
// start building at the top. Always start the build from the top of the page instead.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);

$("#year").textContent = new Date().getFullYear(); // before prepText, so the year gets typed too
prepText();

// Go!
if (reduceMotion) finish();
else runIntro();
document.documentElement.classList.remove("booting"); // see the script in index.html's <head>

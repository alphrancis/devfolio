// Nav bar: background on scroll, the current section's link, and the mobile menu.
import { $, $$ } from "../utils/dom.js";

const navBar = $(".nav");
const sections = $$("main section[id]");
const links = $$("#navLinks a");

addEventListener("scroll", () => {
  const y = scrollY;
  navBar.classList.toggle("scrolled", y > 20);
  let current = "";
  sections.forEach(s => { if (y >= s.offsetTop - 120) current = s.id; });
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
});

// Mobile menu
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");
menuBtn.addEventListener("click", () => {
  menuBtn.classList.toggle("open");
  navLinks.classList.toggle("open");
});
links.forEach(a => a.addEventListener("click", () => {
  menuBtn.classList.remove("open");
  navLinks.classList.remove("open");
}));

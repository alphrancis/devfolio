import { $ } from "../utils/dom.js";

// Contact form: opens the visitor's email app with the message filled in.
// To change the address, edit the mailto below (or hook up Formspree/EmailJS later).
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const subject = encodeURIComponent("OJT Inquiry from " + fd.get("name"));
  const body = encodeURIComponent(fd.get("message") + "\n\n— " + fd.get("name") + " (" + fd.get("email") + ")");
  location.href = `mailto:alphrancisjosh1@gmail.com?subject=${subject}&body=${body}`;
  $("#formNote").textContent = "Opening your email app…";
});

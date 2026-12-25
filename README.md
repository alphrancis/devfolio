# Devfolio

Plain HTML, CSS and JavaScript: no build step. The scripts are ES modules, so open the site through a
local server (VS Code Live Server, or `npx http-server`), not by double-clicking `index.html`.

```
index.html            all the page's content
css/                  linked in index.html; the order matters
  base.css            colours, fonts, resets
  nav.css, buttons.css
  sections/           one file per section (shared.css = headings and spacing)
  intro.css           agents, selection boxes, agent bar
  wide.css            monitors (1400px and wider)
  responsive.css      tablet and phone
  animations.css
js/
  main.js             entry point
  config.js           speed, number of agents, colours, scroll timing
  utils/              page measuring (dom.js), sleeps and tweens (timing.js)
  page/               nav, project cards, tile view, demo videos, certificates, scroll reveals, contact form
  intro/              the build intro
    intro.js          start, skip, replay, end
    crew.js           hands out the work and deploys at the end
    build-actions.js  how one piece is drawn, typed or copied
    auto-scroll.js    snaps from section to section
    welcome.js, letters.js              the WELCOME word
    portrait.js                         the dotted photo
    cursor.js, selection.js, typewriter.js, agent-bar.js, state.js
favicon.ico           browser tab icon (made from images/logo.png)
images/               site logo, profile photo, projects/ (logos, previews, demo video), certificates/
```

| To change | Edit |
|---|---|
| Text, projects, links | `index.html` |
| Intro speed or number of agents | `js/config.js` |
| The email the contact form writes to | `js/page/contact-form.js` |
| Colours and fonts | top of `css/base.css` |

A new `.js` file also needs a `modulepreload` line in `index.html`.

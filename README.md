# SP Lab Report

A free lab report builder that runs entirely in the browser — an SP Siam Ahmed project (Project 7 of the SP Siam Ahmed Projects programme).

**Live demo:** https://spiamahmed69.github.io/sp-lab-report/
**Repository:** https://github.com/spiamahmed69/sp-lab-report

## What it does

Write structured lab reports in the standard nine-section format: aim, theory, apparatus, procedure, observations, calculations, results, conclusion and references.

- Editable observation tables — add rows and columns, rename headings
- Live calculations — mean of readings, pendulum g = 4π²L/T², Ohm's law R = V/I, density, speed, percentage error — with the working shown
- Multiple reports saved in localStorage, with autosave, rename (edit the title) and delete
- Live preview of the finished report, and Print / Save as PDF with a clean print stylesheet
- Export a report as JSON, import it back, or export it as a standalone HTML file
- Two starter templates (simple pendulum, Ohm's law) with standard theory and formulas; their observation tables are sample data, clearly labelled, and must be replaced with your own measurements

## Technology

HTML5, CSS3 and vanilla JavaScript (ES6+) only. No frameworks, no build step, no server. All data stays in the browser's localStorage.

## Pages

- `index.html` — the report builder
- `features.html` — feature explanations
- `how-to.html` — step-by-step guide
- `faq.html` — frequently asked questions
- `developer.html` — about the developer
- `404.html` — not-found page

Every page has its own title, meta description, canonical URL, Open Graph / Twitter Card tags and JSON-LD structured data, plus a sitemap and robots.txt.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server, e.g. `python3 -m http.server` from this directory.

## Developer

Developed by **SP Siam Ahmed** — Full Stack Web Developer, CEO Nlith Agency.

Project by [Nlith Agency](https://nlith-agency.netlify.app/).

# Hubert Kozlowski — Professional Portfolio

Static portfolio website for the Immersive Software Engineering Careers Lab assignment. The design is a wider editorial interpretation of Hubert's personal site: a system light/dark theme, periwinkle accents, system typography, evidence-led reflection layouts and a print-friendly archive mode.

## Run locally

```bash
cd /Users/hubertkozlowski/portfolio-site
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Architecture

No framework or build step is required.

- `index.html` — semantic portfolio content and assignment section structure
- `styles.css` — adaptive light/dark visual system, responsive editorial layout, reduced-motion handling and print/PDF styles
- `script.js` — mobile navigation, active section highlighting, dotted artwork and print preparation
- `assets/` — CV, photos and dotted wave masks

The page is readable with JavaScript disabled. Interactive behaviour is progressive enhancement rather than a requirement for accessing content.
Decorative dotted artwork uses section-specific patterns and individually staggered lights. It remains static without JavaScript or when reduced motion is requested, and pauses offscreen and when the page is hidden.

## Keyboard navigation

- `Tab` moves through links and controls with visible focus indicators
- `Escape` closes the mobile navigation
- Section navigation uses ordinary anchor links
- The skip link is the first tab stop

## Before submission

See [CONTENT-TODO.md](CONTENT-TODO.md) for missing content and where to add it.

## Verification checklist

Before final submission, check:

- desktop and mobile rendering
- no horizontal overflow at 320px
- keyboard-only navigation and visible focus states
- mobile menu open, close and focus restoration
- reduced-motion rendering
- colour contrast on rendered surfaces
- no browser console errors or failed asset requests
- no-JavaScript readability
- print/PDF output

## Deployment

This is a static site and can be deployed without a build step.

### GitHub Pages

1. Commit and push these files.
2. In the repository settings, enable GitHub Pages from the main branch root.

### Netlify or Vercel

Import the repository and use no build command. Publish the repository root.

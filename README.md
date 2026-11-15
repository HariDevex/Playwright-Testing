# Playwright Testing

End-to-end test suite for my own web apps, built with [Playwright](https://playwright.dev) (JavaScript).

| App | Live site | Tests |
|---|---|---|
| J Visual Studio (client website) | https://j-visula-studio.vercel.app | navigation, gallery filters, frame price calculator, booking form, SEO/metadata |
| Developer portfolio | https://hari-devx-portfolio.vercel.app | smoke tests, metadata, crawler-readable content (tracked as `fixme`) |

## What is covered

- **Navigation:** all 7 main pages and 6 service detail pages return 200 with the expected title/heading; header links, "Book Now", logo, and the 404 page.
- **Gallery:** filter buttons show only the selected category; switching back to "All" restores everything.
- **Frame configurator:** price maths for size, material, matting and quantity, plus the generated WhatsApp message.
- **Booking form:** required-field validation, email validation, and the WhatsApp message built from the entered details. `window.open` is stubbed, so no real WhatsApp message is ever sent.
- **SEO:** meta description, `LocalBusiness` JSON-LD, `robots.txt`, `sitemap.xml`, and no uncaught JavaScript errors.
- **Mobile:** header navigation on a Pixel 7 viewport (hamburger menu).

## Run it

```bash
npm install
npx playwright install chromium
npm test                 # everything
npm run test:jvisual     # J Visual Studio only
npm run test:portfolio   # portfolio only
npm run test:ui          # interactive UI mode
npm run report           # open the last HTML report
```

Test a local or preview build instead of production:

```bash
JVISUAL_URL=http://localhost:3000 npm run test:jvisual
```

## Project structure

```
tests/
  jvisual/      navigation, gallery, frames, contact, seo
  portfolio/    smoke
  helpers/      shared test helpers (e.g. WhatsApp hand-off stub)
playwright.config.js   desktop + mobile projects, HTML report, traces/screenshots on failure
.github/workflows/     runs on push, pull request and weekly
```

## Notes

- No credentials are used or stored. Optional settings go in `.env` (see `.env.example`), which is git-ignored.
- Tests only touch my own sites.

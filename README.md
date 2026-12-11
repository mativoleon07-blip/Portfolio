# Lemark — Leon Mativo Portfolio

A Coffee & Cream editorial personal portfolio for Leon Mativo (Lemark), built with plain HTML, CSS, and JavaScript. No build step is required.

## Preview locally

```bash
cd /home/lemarky/portfolio
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Structure

```text
portfolio/
├── index.html
├── css/style.css
├── js/main.js
└── assets/
    ├── favicon.svg
    ├── portrait.svg
    ├── og-image.png
    ├── project-calyx.svg
    ├── project-echo.svg
    ├── project-edumanage.svg
    └── project-osiris.svg
```

## What to personalise

### Portrait

`assets/portrait.svg` is an original abstract placeholder, not a photograph. Replace it with a real portrait when available, ideally a 4:5 image, and update the `img` tag in `index.html` (keep the descriptive `alt` text accurate).

### Contact details

The email address `contact@lemark.dev` is reused from the previous site and should be verified before publishing. Update it in:

- The email links in `index.html`
- `CONTACT_EMAIL` in `js/main.js`

LinkedIn, Instagram, and X are placeholders. The Instagram and X buttons show a toast until real links are available.

### Project links

Project cards currently link to the GitHub profile because individual public repositories and live demos are not verified. Replace each “GitHub profile” link with a project repository or live demo once available, and update the “Live demo — not yet public” notes.

The four project previews are concept illustrations. Replace them with real screenshots when the projects are ready to show publicly.

### Contact form

The form opens the visitor’s email app with the message pre-filled (no backend required). To use a form service such as Formspree, Basin, or a custom endpoint:

1. Set `FORM_ENDPOINT` in `js/main.js` to the service URL.
2. Confirm the service accepts JSON with `name`, `email`, `subject`, and `message` fields.
3. Update the form note in `index.html` to describe the new behaviour.

Without JavaScript, the form falls back to a `mailto:` action.

### Social preview image

`assets/og-image.png` is a 1200 × 630 social preview. Replace it if the portrait or branding changes. For social platforms, `og:image` should ideally use an absolute URL once the final domain is known.

## Visual identity

The site uses a Coffee & Cream palette: espresso, roasted coffee, mocha, latte and warm ivory.

## Page behaviour

- Fixed floating navigation with scroll spy and mobile menu
- Reading progress indicator
- Scroll-reveal sections
- Interactive periodic-table technology section with category filters and a live detail panel
- Single-open project accordions with accessible `aria-expanded`, `aria-hidden`, and `inert` states
- Toast feedback for unavailable social links
- `prefers-reduced-motion` support
- Responsive layouts tested at 1440, 1024, 768, and 390 pixels wide

## Deployment

Upload the contents of the `portfolio` folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, or a standard web server). No server-side runtime is needed.

## Content policy

No certificates, professional security roles, testimonials, statistics, or client work are invented anywhere on the site. The Journey section explicitly notes that credentials will be added only when they are real and verifiable.

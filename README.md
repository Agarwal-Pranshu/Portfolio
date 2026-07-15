# Pranshu Agarwal — Portfolio

Static frontend + one serverless backend endpoint, ready to deploy on Vercel with zero extra config.

## Structure
```
frontend/        static site (index.html, styles.css, script.js, resume.pdf)
backend/api/     Vercel serverless function(s)
  contact.js     POST /api/contact — emails the contact form via Resend
vercel.json      routes frontend/ and backend/api/ correctly
```

No database, no build step — matches the PRD's v1 scope (static/JSON content, no backend/auth needed). The one serverless function exists only so the Contact page's form can actually send mail instead of just opening the visitor's email client.

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Go to vercel.com → **Add New Project** → import that repo. Vercel auto-detects `vercel.json`; no framework preset needed, no build command required.
3. (Optional but recommended) To make the contact form send real email instead of falling back to `mailto:`:
   - Sign up at resend.com (free tier is enough).
   - Create an API key.
   - In your Vercel project → Settings → Environment Variables, add `RESEND_API_KEY`.
   - Redeploy.
4. Click Deploy. You'll get a `*.vercel.app` URL immediately; attach a custom domain under Settings → Domains whenever you're ready.

### Local preview
```
npm i -g vercel
vercel dev
```

## Editing content
Everything is hand-written HTML/CSS/JS — no CMS, no build:
- Projects, certifications, extracurriculars, bio, skills → edit directly in `frontend/index.html`.
- Colors/fonts/spacing → `frontend/styles.css` (`:root` variables at the top control the neon-purple palette).
- Cursor/magnetic/tilt/parallax behavior → `frontend/script.js`.
- Swap `frontend/resume.pdf` for an updated résumé any time (same filename).

## Still needed from you
- Real certifications and extracurriculars (currently placeholder cards on those two pages).
- A professional photo to replace the About page placeholder.
- Project screenshots to replace the striped placeholders on the Projects page.
- The Promo-IQ documentation link, once you have it.

# The Intelligence Lab

Suryansh Singh’s portfolio is a static Next.js App Router site with React, TypeScript, Three.js, Lucide icons, and self-hosted Manrope and DM Sans. The homepage is generated as HTML. The interactive components enhance it after hydration.

## Development

Use Node.js 22.18 or newer.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Open http://127.0.0.1:3000 for the development server. The production build writes to `out/`.

## Deployment

The existing Vercel configuration runs `npm ci` and `npm run build`, then serves `out/`. Serve directory index files on other static hosts so routes such as `/projects/churnguard/` resolve.

Canonical URLs, the sitemap, robots.txt, and the social preview use the existing Vercel origin by default. Set `NEXT_PUBLIC_SITE_URL` at build time for a different domain. The configuration also accepts Vercel’s stable production hostname.

The contact form validates locally and creates an email draft. Ask My Portfolio uses local topic matching and sourced answers. Both features run in the browser with the static export.

## Content and assets

- `src/data/portfolio.ts` contains the résumé, social links, project records, skills, and education.
- `src/components/neural-scene.ts` computes the three interactive poses. WebGL loads separately, pauses offscreen, and starts on interaction on mobile. Reduced-motion and unsupported WebGL use pre-rendered poses.
- `scripts/generate_neural_art.py` regenerates the AVIF and WebP posters and social image with Pillow.
- `public/churnguard-ui.png` is an original Streamlit capture. The WebP is the compact exhibition image. `public/churnguard-roc.png` is the original evaluation plot from ChurnGuard.
- `public/mental-assessment.webp` is a screenshot of the hosted assessment’s Lifestyle step. The project is an educational wellness prototype.
- The chatbot preview illustrates document retrieval using excerpts from the existing résumé. The source repository documents the implemented agent, SQLite checkpoints, and web and PDF search. The hosted Streamlit instance can require sign-in or a wake-up.
- The detailed ChurnGuard case study documents the original saved evaluation and its preprocessing limitation.
- `public/resume.pdf` is the existing résumé. Its original generator is in `scripts/generate_resume.py`.

## Project sources

- [ChurnGuard workflow](https://github.com/TechySuryansh/GenAI/blob/main/README.md) and [saved evaluation](https://github.com/TechySuryansh/GenAI/blob/main/results/metrics.json)
- [Mental Health Tracker prediction API](https://github.com/TechySuryansh/Mental_Health_Tracker/blob/main/main.py)
- [Conversational AI Chatbot agent](https://github.com/TechySuryansh/Chat_Bot/blob/main/backend/langgraph_backend.py)

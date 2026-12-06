# Mehedi Portfolio

Next.js (static export), TypeScript and Tailwind CSS.

## Just open it

Double-click `mehedi-portfolio.html`. No install or server needed.
The contact form and external links need an internet connection.

## Develop

Requires Node.js 20.9 or newer.

    npm install
    npm run dev            # http://localhost:3000

## Build

    npm run build          # static site in out/
    npm run build:single   # also regenerates mehedi-portfolio.html

## Deploy (Vercel)

Import the repository and use the Next.js framework preset.
If you reuse the old Flutter project on Vercel, change its framework preset and
clear the `build/web` output directory override.

SEO: page title, description, Open Graph image and Person structured data are in
`src/app/layout.tsx`; `robots.txt` and `sitemap.xml` come from `src/app/robots.ts` and
`src/app/sitemap.ts`. The site address (`siteUrl` in `src/data/portfolio.ts`) is taken from
Vercel's production domain at build time, so adding a custom domain needs no code change;
set `NEXT_PUBLIC_SITE_URL` to override it. After the first deploy, add the site to Google
Search Console and submit `/sitemap.xml`.

## Edit content

- Text, links, projects: `src/data/portfolio.ts`
- Blog posts: `src/data/blog.ts`
- Images: `public/images/`
- Sections: `src/features/`
- Styles: `src/app/globals.css`

## Visual theme

Near-black night lit in amber (`#F0A24C`), fonts Inter Tight, Google Sans Flex and JetBrains Mono
(bundled via Fontsource, so the single HTML works offline). Theme variables and scene styles live in
`src/app/globals.css`; the scroll scenes are at the end of that file.

## Scroll scenes

- Nav (`src/features/Navbar.tsx`): pill links with a sliding amber indicator, always stays on screen (sticky),
  full-screen menu under 980px. Links come from `navItems` in the data file.
- Hero (`src/features/Hero.tsx`, WebGL in `src/features/hero/heroGl.ts`): pinned for 175vh; on desktop the text (name, intro, buttons incl. a Resume link to `profile.resumeUrl`, stats) is one
  flex column (`.h-col`) aligned with the nav, with a staggered entrance, and the portrait sits on the right (stacked on mobile); the
  portrait is a point cloud sampled from `profile.image` (must be a transparent PNG), the name is crisp
  gradient text (first name ink, last name amber) on one line on desktop (two lines on mobile) under a "Hello, I'm" label; on scroll it drifts left and fades (the two lines slide apart on mobile). Followed by the two-row tech band (`techBand`).
- Expertise (`src/features/Skills.tsx`): pinned, the `skillCategories` cards travel sideways.
- Work (`src/features/Projects.tsx`, WebGL in `src/features/projects/ribbon.ts`): pinned for 720vh;
  project cards show each project's screenshot as is (keep them 1200 × 800, 3:2) and
  ride a 3D ribbon, then land in a grid. Clicking a card opens the details sheet. Hidden buttons give
  keyboard access; without WebGL the section falls back to a plain grid.

- Blog (`src/features/Blog.tsx`, posts in `src/data/blog.ts`): sticky cards that stack and dim as you
  scroll; each opens in a full-screen reader. In a post body, `## ` starts a heading and ``` wraps code.

three.js is loaded with a dynamic import so it does not block the first paint.

# Quantitative Aptitude — Chapter-wise Reference

A Windows-Explorer-style web app that lets you browse 39 chapters of quantitative aptitude content (Arithmetical Ability + Data Interpretation), each with theory, formulas, solved examples, and practice questions with answer reveals.

## Live site

After enabling GitHub Pages, the site will be available at:

```
https://kartheekbvs89-arch.github.io/apti/
```

## Tech stack

- Next.js 16 (App Router, static HTML export)
- TypeScript 5
- Tailwind CSS 4
- shadcn/ui component library
- Custom Windows-Explorer-style folder-tree UI

## Local development

```bash
bun install
bun run dev      # http://localhost:3000
```

## Build for GitHub Pages

The project is configured for static export with `basePath: "/apti"` in `next.config.ts`.

```bash
bun run build:pages    # produces out/ directory with static HTML
```

## Deployment

The `gh-pages` branch holds the built static files. To redeploy after changes:

```bash
bun run deploy         # builds and pushes out/ to gh-pages branch
```

Then in GitHub: **Settings → Pages → Source = Deploy from a branch → Branch = `gh-pages` / `/(root)`**.

## Project structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main file-explorer UI (sidebar tree + content viewer)
│   ├── globals.css         # Light-mode Explorer palette + tree/folder icon styles
│   └── api/route.ts        # Static sample API route
├── data/
│   └── chapters.ts         # Auto-generated chapter data (39 chapters, ~1.2MB)
├── components/ui/          # shadcn/ui component library
└── lib/utils.ts            # Tailwind class utilities
```

## Content

All 39 chapters across 2 sections:

**Section I — Arithmetical Ability** (35 chapters): Number System, HCF & LCM, Decimal Fractions, Simplification, Square/Cube Roots, Average, Problems on Numbers, Problems on Ages, Surds and Indices, Logarithms, Percentage, Profit and Loss, Ratio and Proportion, Partnership, Chain Rule, Pipes and Cisterns, Time and Work, Time and Distance, Boats and Streams, Problems on Trains, Alligation or Mixture, Simple Interest, Compound Interest, Area, Volume and Surface Area, Races and Games of Skill, Calendar, Clocks, Stocks and Shares, Permutations and Combinations, Probability, True Discount, Banker's Discount, Heights and Distances, Odd Man Out and Series.

**Section II — Data Interpretation** (4 chapters): Tabulation, Bar Graphs, Pie Chart, Line Graphs.

Each chapter contains:
- **Theory** — fundamental concepts
- **Formulas** — key formulae as expandable folder-tree rows
- **Solved Examples** — worked problems with expandable step-by-step solutions
- **Exercise** — objective questions with selectable options and answer reveal

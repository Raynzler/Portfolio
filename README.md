# Hamza Shaikh · Portfolio

**Live at [shamza31.vercel.app](https://shamza31.vercel.app)** · [Projects](https://shamza31.vercel.app/#projects) · [CV (PDF)](https://shamza31.vercel.app/Hamza_Shaikh_CV.pdf) · [Contact](https://shamza31.vercel.app/#contact)

[![Home page of the portfolio: name, role, availability and proof points over a dark TRON-style grid](docs/screenshot.webp)](https://shamza31.vercel.app)

I'm a site reliability and infrastructure engineer, currently doing an M.Sc. in Computer Science at RPTU Kaiserslautern. This is the code for my portfolio site. It boots like a terminal, then opens into a grid inspired by TRON.

## What's on the site

| Project | What it does | Links |
|---|---|---|
| **SentinelSOL** | Go daemon and 3-sigma alerts that spot a Solana validator slowing down. Winner, Superteam Germany / neosfer Solana Ideathon 2026. | [Site](https://sentinelsol-sre.vercel.app) · [Code](https://github.com/Raynzler/SentinelSOL) |
| **AutoSRE** | Chaos engineering platform in Python and Go. Breaks live services on purpose, then checks that the resilience patterns hold. | [Site](https://auto-sre.vercel.app) |
| **GridCast** | 28 LSTM models forecasting regional temperatures from 70 years of data. B.E. capstone. | |

There's also my experience, skills, certifications and a CV you can read or download.

## How it's built

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion and Lenis. The page is prerendered and hosted on Vercel.

A few things I cared about:

- **The boot never traps you.** It plays once per session, any key, click or tap skips it, and links to a section (like `/#cv`) go straight there.
- **Motion is optional.** With reduced motion turned on, the smooth scrolling and looping animations switch off.
- **Scrolling stays cheap.** Scroll effects write CSS variables and transforms directly, so React doesn't re-render on every frame. Animations pause when the tab is hidden.
- **The CV link doesn't change.** New versions replace the file at the same URL, and the old URL redirects to it.

## Run it locally

You need Node.js 20.9 or newer and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Raynzler/Portfolio.git
cd Portfolio
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000). `pnpm lint` checks the code and `pnpm build` makes the production build.

## Where things are

| Path | What's there |
|---|---|
| `app/` | Page, layout, global styles and the link preview image |
| `components/` | One file per section or visual effect |
| `lib/constants.ts` | Boot timing, availability text, layout values |
| `lib/grid-runtime.ts` | Runs the background: power-up, scroll signal, pausing |
| `public/` | CV, icons and project images |

There are a few hidden commands on the site too. Try typing the name of a film character.

## Get in touch

[er.hamzashaikh@gmail.com](mailto:er.hamzashaikh@gmail.com) · [LinkedIn](https://linkedin.com/in/shamza31) · [Telegram](https://t.me/shamza31)

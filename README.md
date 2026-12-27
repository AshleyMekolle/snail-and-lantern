# Snail & Lantern

A quiet companion for reading the Bible, praying, and then going outside. Everything you write stays on your device.

## Run it
You need [Node](https://nodejs.org) 24 or newer.

    npm install
    npm run build
    npm start

Then open http://localhost:3000. After the first visit it works with no internet, apart from the music and video players.

`npm run dev` is for changing the code. Offline use only works in the built version.

## On your phone
A phone will only install an app from an `https` address, so `http://localhost` on your computer is not enough. The `out/` folder is a complete plain website: any static web host can serve it. Nothing you write is ever in that folder. Your notes belong to one browser at one address, so make a backup (Library, Settings and backup) before you change either.

## Checks
| Command | What it does |
| --- | --- |
| `npm run typecheck`, `npm run lint` | Types and code rules |
| `npm run content` | Rebuilds the plans and essays. Fails on a bad reference or a misquoted Bible phrase |
| `npm run check:bible` | Compares italic phrases with the stored Bible |
| `npm run check:quotes <folder>` | Compares every quotation with Project Gutenberg texts you have downloaded |
| `node scripts/check-links.mjs` | Opens every outside link |
| `npm test` | Runs the built app in Microsoft Edge: saving, backup, offline, highlights, players, contrast, and all 195 passages |

## Where things are
`content/` is the writing, in plain text. `scripts/` turns it into the files in `public/content`. `sources/` holds the untouched Bible download. `src/views` has one file per screen. `DECISIONS.md` says why things are the way they are.

# Snail & Lantern: plan, decisions and design notes

## Plan
1. Bible data, reference parser, content compiler that refuses bad references and unverified quotes.
2. Today, Bible reader (with highlighting) and the first plan. Then the rest.
3. All plans in small batches, reread and revised. Essays, book introductions, bookshelf.
4. Listening: Apple Music, YouTube, Apple Podcasts, own audio, ambient sound. "Voices" (YouTube people).
5. Screenshots, criticism, two or more design passes. Tests. Type check, lint, build.

## Choices made without asking
- **New folder.** `Projects` holds other work, so the app lives in `Projects/snail-and-lantern`. No earlier version of the app existed there, so there was no saved data to migrate. The database is versioned from day one so later changes can migrate it.
- **Static export.** `next build` writes plain files to `out/`. `npm start` serves them with a small Node server. This makes real offline use simple: the service worker stores every page, font, plan and Bible book the first time.
- **Bible.** World English Bible, eBible.org USFM edition with the full ecumenical book set. The deuterocanon/apocrypha is included in its own section, with a plain note on who reads it as Scripture. The source zip is kept in `sources/`. The text is not altered. This edition prints God's name as "Yahweh"; Settings explains it.
- **Bible text in content.** Plans and essays store references, never verses. Short phrases inside a sentence are written `[[Mark 4:38|phrase]]` and the compiler fails unless the phrase is really in that verse.
- **Quotes from thinkers.** Kept in `content/quotes.json`, each with work, section, translator and Project Gutenberg number. `npm run check:quotes` compares every one with the source text. Simone Weil's English translations are in copyright, so she is only summarised.
- **Highlights** are stored as positions inside a verse or paragraph plus the words themselves, so they survive reloads, text size, dark mode, and small later edits to the text. A verse highlighted inside a plan is the same highlight in the Bible.
- **Progress.** A plan remembers a place, not dates. Nothing in the data model can express "missed".
- **Church season** uses the Western calendar by default, Eastern (Julian Easter) by choice, or none.
- **Apple Music.** Format checked against Apple's own oEmbed answer (`music.apple.com/api/oembed`) and Apple's "Copy Embed Code" guide: host `embed.music.apple.com`, same path, `i=` kept for a song in an album, height 175 for a song and 450 otherwise, with Apple's own `allow` and `sandbox` values. No MusicKit, no key.
- **Voices.** YouTube channels were opened one by one and are linked by channel ID. The list crosses traditions on purpose, says where each person stands, and gives one first video rather than a feed.

## Design notes
A manuscript whose margins have grown into a garden at dusk.
- Structure comes from book parts: rubrics (berry red labels), decorated initials, marginal notes, contents lists with dot leaders, ruled lines, pointing hands. No rows of rounded cards.
- Wide screens: the main menu hangs on a vine in the left margin. Phones: the menu sits on a garden wall along the bottom.
- Every section opens with its own drawn scene; every plan has its own small drawing. Ink line first, flat colour slightly off register, like an old print.
- The sky follows the clock (dawn, day, dusk, night); plants follow the church season. Never linked to what you did or did not do.
- Colour: page #E9F0EA, ink #1E2A3A, lapis #2F5488, moss #55703F, marigold #E3A72F, berry #A63D57. Marigold is never used for text on the light page (contrast too low). Night garden is deep blue.
- Reading: Literata, about 65 characters a line, nothing moving beside the text.

## Later decisions
- **Who is speaking.** The text was written by an AI and the About page says so first. "I" is a voice, not a person: it claims no memories, no church and no experience. The situations in the plans are invented and labelled that way on the About page.
- **Leaving mid-sentence.** A browser may stop a closing page before the database has finished. Anything still being saved is also put in localStorage and moved into the database next time. Found by a test that types and leaves twenty times.
- **Backup.** Adding keeps the newer copy of each thing. Replacing asks twice and happens in one transaction. Every record is checked first, so a damaged file cannot break a page. Sound files are optional because they are large. The file is not encrypted, and the page says so.
- **Preload files on Windows.** Next writes them as folders on Windows but asks for them with dots. `scripts/build-sw.mjs` renames them; without that, moving between pages offline fails.
- **Numerals.** IM Fell's 1 looks like a capital I ("Mark II"), so all numerals come from Literata. Crisis numbers are set in Atkinson Hyperlegible, large and bold.
- **Help numbers** were looked up in December 2026. The country is unknown, so four are listed and findahelpline.com covers the rest.
- **Em dashes** appear only inside the World English Bible, which is not altered.

## Critique rounds
**One.** The desktop garden was a cropped rectangle and the margins were blank. A midday sun shone over the night page. The holly had eyes. The crisis numbers were hard to read.
Changed: garden runs full width with an uneven lower edge; dark mode is always night; wide pages are ruled and pricked like a manuscript leaf, with the drawings in the margin and a snail that walks down the rule as you read; new holly; clear numerals.

**Two.** The garden appeared twice after finishing a day on a phone. A tapped verse did not show what would be marked. The hare was cut off on phones. "Read ahead" named the wrong day.
Changed: one garden, in which the snail falls asleep; the chosen verse lights up; the scene is framed from the right on narrow screens; the finished day is remembered.

## Not done or not known
- Tested only in Microsoft Edge on Windows, at phone and desktop sizes. Not tested on a real phone, or in Safari or Firefox.
- Touch selection was tested by making the selection in code with touch emulation, not with a finger and handles.
- The players load and answer. Whether a full song plays depends on being signed in to Apple Music, which was not tested.
- No pastor, priest or scholar has read the content.

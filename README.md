# The Manual and the Machine

A personal site built around a daily habit: learn something, make something, write it down. The homepage is a music box with one pin for every day.

Next.js (React), made for Vercel.

## Put it online

1. On [vercel.com/new](https://vercel.com/new), import this repository. The defaults are right.
2. In the project, open **Storage** and add **Upstash Redis** (the free plan is enough). Connect it to **Production** only.
3. Open **Settings, Environment Variables** and add `WRITE_PASSWORD` for Production. Use a long one.
4. Redeploy, then open `/write` on your site and sign in.

Until steps 2 and 3 are done the site still works, but nothing can be saved or counted.

## Every evening

Go to `/write`. Start the clock, learn, write three short things, publish. It saves as you type, and you can start on the laptop and finish on the phone.

- A day turns over at 4 in the morning in Thimphu, so writing past midnight still counts for the evening.
- You can finish yesterday if you forgot to. Older gaps stay empty holes.
- To fix an old day, open `/write?day=12`.
- Put `*stars*` around a few words in the title or in Next, and the pen marks them.

## Articles and reflections

Add a file to `content/writing`, for example `my-first-piece.md`. Its name becomes the link.

```
---
title: What I learned about queues
date: 2027-01-20
kind: article
day: 20
summary: One or two sentences for the homepage.
---
The text, in Markdown.
```

`kind` is `article` or `reflection`. `day` links it to the day it grew out of. `draft: true` keeps it off the real site. Push the file and Vercel publishes it.

## Things to change

| What | Where |
| --- | --- |
| Name, email, GitHub, photo, first day, time zone | `lib/config.ts` |
| Projects (`hidden: true` leaves one out) | `lib/work.ts` |
| Ideas | `lib/ideas.ts` |
| Colours and sizes | top of `app/globals.css` |

## Visitors

The site counts people, countries, and for each article its viewers and reads. A read means someone reached the end and spent enough time to have read it.

No cookies, and no addresses are stored. People are turned into scrambled codes and counted with Redis HyperLogLogs, which can say how many there were but not who. Large counts can be off by about 1%. Your own visits are not counted while you are signed in, and known robots are skipped. Countries come from Vercel, so they stay empty on your own computer.

## Sample data

Preview links and `npm run dev` show made-up days, articles and visitors, with a notice at the top. The real site never does. Set `SAMPLE=0` or `SAMPLE=1` to choose yourself.

## On your computer

```
npm install
npm run dev
npm test
npm run typecheck
```

Fonts are Departure Mono and Spectral, both under the SIL Open Font License (`assets/fonts/LICENSE.txt`).

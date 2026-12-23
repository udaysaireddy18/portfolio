# Performance

Measured on 23 December 2026 with `scripts/measure.mjs`: production build, median of three runs, server on the same machine. Real visitors are further away, so expect a higher first byte. Raw numbers are in `performance-data.json`.

**These runs had no graphics card.** Chromium drew the 3D in software on two processor cores. That makes the pages with 3D look much worse than they will on real hardware, and it means frame rate could not be measured.

## Desktop, 10 Mbit/s, 40 ms

| Page | LCP | CLS | INP | JavaScript | Everything |
| --- | --- | --- | --- | --- | --- |
| / (first visit) | 0.28 s | 0.000 | not measured | 299 KB | 456 KB |
| / (3D on) | 0.28 s | 0.000 | 536 ms | 559 KB | 716 KB |
| /professional | 0.29 s | 0.000 | 16 ms | 261 KB | 402 KB |
| /identity (3D on) | 0.30 s | 0.000 | 312 ms | 513 KB | 712 KB |
| /engineering/algorithms | 0.26 s | 0.000 | 16 ms | 265 KB | 443 KB |
| /projects/sharex | 0.28 s | 0.000 | 32 ms | 270 KB | 467 KB |
| /perspective (3D on) | 0.27 s | 0.000 | 760 ms | 517 KB | 818 KB |
| /intelligence (3D on) | 0.28 s | 0.000 | 544 ms | 515 KB | 656 KB |
| /labs/graphics/terrain | 0.27 s | 0.000 | not measured | 268 KB | 458 KB |

## Mobile, 1.6 Mbit/s, 150 ms, processor slowed four times

| Page | LCP | CLS | INP | JavaScript | Everything |
| --- | --- | --- | --- | --- | --- |
| / (first visit) | 0.96 s | 0.000 | not measured | 211 KB | 336 KB |
| / (3D on) | 0.98 s | 0.000 | 672 ms | 471 KB | 596 KB |
| /professional | 0.95 s | 0.000 | 32 ms | 173 KB | 282 KB |
| /identity (3D on) | 0.96 s | 0.014 | 280 ms | 480 KB | 648 KB |
| /engineering/algorithms | 0.94 s | 0.062 | 40 ms | 178 KB | 330 KB |
| /projects/sharex | 0.97 s | 0.000 | 56 ms | 182 KB | 347 KB |
| /perspective (3D on) | 0.96 s | 0.010 | 936 ms | 444 KB | 674 KB |
| /intelligence (3D on) | 0.98 s | 0.000 | 608 ms | 433 KB | 541 KB |
| /labs/graphics/terrain | 0.93 s | 0.038 | not measured | 180 KB | 338 KB |

## Against the targets

| Target | Result |
| --- | --- |
| LCP under 2.5 s | Met on every page measured, at most 0.98 s |
| CLS under 0.1 | Met on every page measured, at most 0.062 |
| INP under 200 ms | Met on pages without the 3D scene, at most 56 ms. **Not shown** for pages with it: 280 to 936 ms under software rendering |
| 60 fps desktop, 30 to 60 mobile | **Not measured.** Needs real devices |

A visitor whose browser has only software rendering is given Lite automatically, so they do not get the slow numbers above. An earlier run of the homepage in Lite measured INP at 32 ms on desktop and 56 ms on mobile.

## Check it on real devices

1. Open the site on a laptop and on a mid-range Android phone.
2. Open the menu and choose **Developer**. The panel in the corner shows the live frame rate, largest paint and layout shift.
3. Visit the homepage, `/perspective` and `/intelligence`, scroll slowly, and note the lowest frame rate.

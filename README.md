# Scotty at Camp

Scott Whiting’s ministry site for his work in the kitchen at Grand View Camp. The pages are plain HTML, CSS, and JavaScript, so you can edit them directly on GitHub. There is no build step.

The live preview is on GitHub Pages:

https://skyhart1377.github.io/Camp-Support-Website/

The custom domain `https://scottyatcamp.com/` comes later. Do not add a `CNAME` file until you are ready to switch the domain. The checklist at the bottom walks through that cutover, including **Enforce HTTPS**.

## What’s in the folder

| Path | What it is |
| --- | --- |
| `index.html` | Home |
| `about-me/` | About Me |
| `prayer/` | Prayer requests |
| `support/` | Support letter, progress ring, and the PayPal button |
| `home/` | A short redirect to the home page, so `/` and `/home/` are not two copies of the same page |
| `404.html` | The page people see when a link misses |
| `css/styles.css` | All of the styling |
| `js/nav.js` | Mobile menu, the sticky gold header line, Back to top, and the copyright year |
| `js/site-config.js` | The one place for the support goal, prayer date, answered-prayer count, and camp dates |
| `js/support-tracker.js` | Draws the support rings from `js/site-config.js` |
| `js/countdown.js` | Camp-season countdown on the home page |
| `js/status-badges.js` | The “Updated …” badges, the answered count, and the jump to Past Updates |
| `js/milestones.js` | The About Me timeline and milestone carousel |
| `js/share.js` | Share this page on Prayer and Support |
| `js/prayer-notes.js` | Turns a `[Praise: ...]` note into a highlighted callout |
| `assets/` | Photos, the Grand View logo, favicons, and the share image |
| `favicon.ico` | Browser tab icon |
| `robots.txt` and `sitemap.xml` | Notes for search engines |
| `.nojekyll` | Tells GitHub Pages to publish these files as-is and skip Jekyll. Without it, Jekyll can hide files and change how the site is built |
| `scripts/` | The checks GitHub runs on a pull request |
| `.github/workflows/` | Those checks, plus a downloadable preview of the site |

## Look at the site on your computer

From the project folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/ .

## Edit the prayer requests

Open `prayer/index.html`. The heading is `Prayer Requests from Me`. The date lives on the “Updated …” badge, which reads `prayer.lastUpdated` in `js/site-config.js`. Change that date when you update the list, and edit the items inside the current list.

To mark something God has already done in the current list, keep it in the same list item and add a note in brackets:

```html
<li>Pray for the summer crew. [Praise: the walk-in cooler is repaired.]</li>
```

The page turns `[Praise: ...]` into a highlighted praise note. The words stay in the HTML, so you can keep editing them like any other sentence.

The current list stays at the top. **Past Updates** stays closed at the bottom until someone opens it. The gold header reads `Past Updates — Prayers answered (N)`. `N` is `prayer.answeredCount` in `js/site-config.js`. A small “Prayers answered (N)” badge under the Updated line jumps down and opens that box.

Inside Past Updates, group older notes by season and year with a nested dropdown (`Spring 2025`, and so on). An entry that is an answered prayer gets `<p class="answered-pill">Answered</p>` just above its words. Other past entries do not. The truck payoff from spring 2025 is the first answered entry. Keep Scott’s wording as he wrote it, including the praise note.

`answeredHighlights` in `js/site-config.js` is the short list of what God has done. Keep `answeredCount` equal to the number of Answered entries on the page.

## Update the support percentage

Open `js/site-config.js`. Under `support`:

```js
support: {
  raised: 0,
  goal: 15000,
  lastUpdated: "Dec 2026"
}
```

`raised` and `goal` are still dollars, but only so the page can divide them. Edit those two numbers at the top of `js/site-config.js`. The Support page and the small ring beside the Summer Camp countdown on the home page show the percentage and nothing else. They never show a dollar amount, including in the screen-reader label. At 0% the caption reads “Just getting started.” Gold ticks at 25%, 50%, and 75% light up once the percentage reaches each one. `lastUpdated` is the “Updated …” badge on the Support page.

Prayer and Support each have a **Share this page** button. On a phone it opens the share sheet when the browser has one. Otherwise it copies the page link and says “Link copied!”

## Camp dates

Summer Camp 2027 is already listed in `seasons` inside `js/site-config.js`. The home countdown uses that name. Teen 1 starts June 7, 2027, and the season runs through July 30, 2027. Those dates use Arizona time.

Before June 7, the home page counts days, hours, and minutes. From June 7 through July 30 it says “Camp in session” and does not tick. After July 30 it uses the next season in the list. If that summer is not listed yet, it says “Next summer dates coming soon.”

To roll into 2028, copy the 2027 block and set `name` to `Summer Camp 2028`, with that summer’s real start and end. Leave the 2027 block in place. Also change the plain sentence “Teen 1 starts June 7, 2027.” in `index.html`. That sentence is what people see if the countdown script does not run.

The countdown and the rings stay still if a visitor has asked their device to reduce motion.

About Me is a horizontal timeline (`2019: College`, `2023: First Summer`, `2024: Full-Time`) above a carousel in `about-me/index.html`. The story paragraphs stay inside the slides. Arrow buttons, the timeline, the keyboard, and a swipe on a phone all move between milestones. Reduced motion jumps to the slide instead of animating.

The header picks up a gold line once you scroll on a wide screen, and a **Back to top** link appears on longer pages.

## Add or replace a photo

Resize before you commit. A phone photo straight from the camera is much larger than the page needs.

1. Export a JPEG and a WebP at about 560, 840, and 1200 pixels wide. [Squoosh](https://squoosh.app/) can do both. The support headshot only needs one square around 520 pixels.
2. Put the files in `assets/`.
3. Copy a `<picture>` block from a page that already has a photo, point it at your new files, and write an `alt` that says what is in the picture.
4. Photos below the first screen should use `loading="lazy"` and `decoding="async"`.
5. The banner behind the page titles is preloaded in each page’s `<head>`. If you replace that banner, update the preload link and the `<picture>` in the hero together.

The logo in the header stays `assets/logo-grand-view.png`.

## Checks that run on a pull request

GitHub runs these when you open a pull request, and again when something merges to `main`. The link check also runs on the first day of each month.

- **Header and footer sync** — the menu and the copyright line stay the same on every page (paths like `../` are allowed to differ).
- **HTML validation** — the pages are valid HTML.
- **Link check** — internal files exist, and links to Grand View, PayPal, and the font host still answer. Addresses on `scottyatcamp.com` are skipped until the domain cutover.
- **Spelling** — visible text is checked against a normal dictionary plus `scripts/dictionary.txt`, which holds camp and ministry words such as Grand View, Scotty, PayPal, and Kaitlyn. Add a real word there if a check flags a name. Fix the sentence if it flagged a typo.

You do not need to install anything to edit the site. To run the same checks on your computer: `python3 scripts/check-sync.py`, `python3 scripts/check-links.py`, and `python3 scripts/check-spelling.py` (that one needs `pip install pyspellchecker==0.8.2`). HTML validation also needs Java and the [Nu Html Checker](https://github.com/validator/validator/releases/download/latest/vnu.jar).

## Branches and pull requests

Editing `main` publishes to GitHub Pages as soon as the commit lands. A pull request runs the checks first.

1. Start a branch from `main` and make the edits there.
2. Open a pull request into `main`.
3. Wait for the checks above to pass.
4. On the pull request, open the **Actions** tab, then the **Preview** run, and download the **site-preview** artifact. Unzip it and open `index.html` if you want to click through before merging. GitHub Pages itself keeps serving `main`, so the preview cannot replace the live site.
5. Merge the pull request when it looks right.

## Custom domain cutover for scottyatcamp.com

Do this in one sitting, when you are ready for `scottyatcamp.com` to serve this site. Adding the `CNAME` file makes the `github.io` address redirect to the custom domain, so the preview breaks if the domain is not pointed here yet.

1. Confirm the site looks right at https://skyhart1377.github.io/Camp-Support-Website/ .
2. At the domain registrar, point DNS at GitHub Pages:
   - `A` records for `scottyatcamp.com`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` pointing at `skyhart1377.github.io`
3. Add a file named `CNAME` in the project root. Its only line should be `scottyatcamp.com`. Commit that file to `main`.
4. In the repository on GitHub, open **Settings → Pages** and confirm the custom domain is `scottyatcamp.com`.
5. Wait until GitHub finishes the DNS check and issues a certificate.
6. In **Settings → Pages**, tick **Enforce HTTPS**.
7. Open https://scottyatcamp.com/ and confirm the lock icon. Relative links do not need to change.

The copyright line in the HTML says ©2027. A small script moves it forward in 2028 and after, and leaves it at 2027 until then.

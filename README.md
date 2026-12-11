# Scotty at Camp

Static pages for Scott Whiting’s Grand View Camp ministry site. The layout, palette, and copy follow the published [scottyatcamp.com](https://scottyatcamp.com/) site, with the copy corrections Scott approved. Pages are plain HTML, CSS, and JavaScript, with no build step.

Paths stay the same as the live site so existing links keep working:

- `/` and `/home/` — Home
- `/about-me/` — About Me
- `/prayer/` — Prayer
- `/support/` — Support

Links and images use relative paths, so the same files work at the GitHub Pages preview (`https://skyhart1377.github.io/Camp-Support-Website/`) and at `https://scottyatcamp.com/` after DNS is switched.

## Preview locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open:

- http://localhost:8000/
- http://localhost:8000/home/
- http://localhost:8000/about-me/
- http://localhost:8000/prayer/
- http://localhost:8000/support/

## Update the support tracker

Raised and goal amounts live in one place, at the top of [`js/support-tracker.js`](js/support-tracker.js):

```js
var SUPPORT_RAISED = 0;
var SUPPORT_GOAL = 15000;
```

`SUPPORT_RAISED` is dollars received so far. `SUPPORT_GOAL` is the fundraising goal in dollars. The ring, the percentage, and the “Support Raised” label all come from those two numbers. The ring draws itself when the tracker scrolls into view.

## Custom domain

Do not add a `CNAME` file until DNS for `scottyatcamp.com` points at GitHub Pages. Adding it earlier breaks the `github.io` preview.

When you are ready to cut over:

1. Create a `CNAME` file in the repository root whose only line is:

   ```
   scottyatcamp.com
   ```

2. Commit that file and push it to the branch GitHub Pages publishes.
3. In the repository’s Pages settings, confirm the custom domain.
4. Point DNS at GitHub Pages:
   - `A` records for the apex domain: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` to `skyhart1377.github.io`, if you use `www`

Relative links do not need to change for the cutover.

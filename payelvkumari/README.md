# Payel V Kumari · Portfolio

My personal portfolio website: Digital Analyst, SEO, AI search and creative freelancing, based in Kochi, Kerala.

A plain HTML, CSS and JavaScript site with no build step. Live at **https://payelvkumari.vercel.app/**.

## What's in this folder

| File / folder | What it is |
| --- | --- |
| `index.html` | The page itself, with the Google and LinkedIn preview tags |
| `content.js` | **All the text, links and photos.** This is the file you edit |
| `css/style.css` | Colours, fonts and layout |
| `js/app.js` | Animations, the character, the photo gallery and dark mode |
| `assets/` | The character, the portrait, the preview card and the favicon |
| `assets/gallery/` | The "Life snapshots" photos |
| `robots.txt`, `sitemap.xml` | Help Google find the site |
| `404.html` | Sends broken links back to the home page |

## Put it online with Vercel (free, no Git)

1. Sign up at [vercel.com](https://vercel.com).
2. Open [vercel.com/drop](https://vercel.com/drop) and drag this whole folder (or the .zip) onto the page.
3. Enter the project name **payelvkumari** and click **Deploy**.
4. The site goes live at **https://payelvkumari.vercel.app/**, which is already filled in as the site address in `index.html`, `robots.txt` and `sitemap.xml`.

**To update later:** edit the files on your computer, then deploy the folder again to the same project from the Vercel dashboard.

## Change things later

- **Text or links:** open `content.js` in any text editor (TextEdit, Notepad or VS Code), edit the words between the quotes, save, and deploy the folder again.
  Keep the quotes `"..."` and commas as they are. Only change the words inside them.
- **Add a photo to the gallery:**
  1. Copy the photo (e.g. `trip.jpg`) into the `assets/gallery` folder.
  2. In `content.js`, find `"gallery"` → `"items"`. Copy one photo block, paste it after the last one with a comma between them, and change it:
     ```js
     { "src": "assets/gallery/trip.jpg", "caption": "weekend trip", "alt": "Payel on a weekend trip" }
     ```
- **Remove a photo, project or skill:** delete its `{ ... }` block in `content.js`, and the comma before it.
- **Change colours:** in `content.js`, edit `"theme"` (`"p"` is the main pink).
- **Mini link page:** add `#mini` to the end of your address (e.g. `https://payelv26.github.io/#mini`). It works well as an Instagram bio link.

> Tip: keep a copy of the folder before you edit. If something breaks, deploy the copy again.

## Show up on Google

1. Open [Google Search Console](https://search.google.com/search-console). Add your site address as a **URL prefix** property, and verify it with the **HTML tag** method: paste the tag into `index.html` right under `<head>`.
2. In **Sitemaps**, submit `sitemap.xml`.
3. Within a few days, Search Console shows how often you appear in Google, the clicks you get and the words people searched for.

## Count visitors and clicks (optional)

Create a free property at [Google Analytics](https://analytics.google.com), copy its tag, and paste it into `index.html` where it says
`<!-- Optional analytics: paste your Google Analytics tag here -->`.

## Your own domain (optional)

Buy a name such as `payelvkumari.com`. In Vercel, open the project → **Settings → Domains**, add it and follow the DNS steps. Then replace `https://payelvkumari.vercel.app/` with the new address in the three files.

---

Made with ❤️ by Payel V Kumari · [LinkedIn](https://www.linkedin.com/in/payelv26/) · [Instagram](https://www.instagram.com/okayeishhh/)

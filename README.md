# Creative Gifting

A simple one-page website for Mom's homemade gift-packing business. It shows our products with
photos and prices, and lets customers reach us on WhatsApp or by phone. That's all it needs to do.

## How it works
- **The website** is plain HTML, CSS and JavaScript. There's nothing to install or build.
- **The 3D part** is `scene.js`. It draws one gift box and one set of flowers with Three.js (a free 3D library in
  `vendor/`). As you scroll, the same flowers move out of the box, into a garland for the chosen occasion, around the
  gift you plan, and into a flower bed. On an old phone without 3D the page still works, with a picture instead.
- **The personal plan** saves nothing. It only writes a WhatsApp message from what was tapped.
- **Products and shop details** live in two small files, `content/products.json` and `content/settings.json`.
  The page reads them and shows them.
- **Mom edits** those files from her phone with [Pages CMS](https://pagescms.org), which gives her a
  simple form. She logs in with a link sent to her email, so she doesn't need a GitHub account.
- **Hosting** is on Cloudflare Pages (free). Every time Mom taps Save, the site updates in about a minute.
- **Undo:** every change is saved in GitHub's history, so any mistake can be reversed.

## Who does what
| Mom | Me (the developer) |
|---|---|
| Add / hide products, change prices and photos | Look and layout of the site |
| Update phone, WhatsApp, Instagram, about text | Domain, hosting, fixing anything that breaks |

## Costs
| Item | Cost |
|---|---|
| `.in` domain | about ₹500–900 a year (check the renewal price, not just the first-year offer) |
| Hosting (Cloudflare Pages) | free |
| Editing (Pages CMS) | free |
| Instagram, WhatsApp Business, Google Business Profile | free |

## Files
```
README.md        this file
PLAN.md          the steps to get the site live
MOM_GUIDE.md     how Mom updates the site from her phone
GROW.md          free ways to get customers (Instagram, WhatsApp, Google)
CLAUDE.md        instructions for Claude Code when working on this repo
index.html       the page
style.css        colours, sizes and layout (all colours are at the top)
app.js           fills the page from content/, the photo shelf, the big view and the plan
scene.js         the 3D gift box and flowers
check.mjs        `node check.mjs` checks that every photo and phone number is in place
fonts/, vendor/  Playfair Display, Poppins and Three.js, stored here so the page loads fast
content/         products.json and settings.json (what Mom edits)
images/          product and banner photos used by the site
assets-inbox/    raw photos and logo before they're picked and resized
```

## Good to know
- Photos in `images/` are smaller copies. The three pictures whose names start with `idea-` are AI paintings, marked
  "Idea sketch" on the website, because we had no photos for Diwali, office and return gifts yet. When Mom has real
  photos, replace the picture and remove `"idea": true` in `content/products.json`.
- The occasions (Bride, Groom, Shagun, Baby, Festive) are listed in `content/settings.json`. Each product's `category`
  must be one of them. Each has its own garland in `scene.js`.
- To show an Email button, fill in `email` in `content/settings.json`. To show an About section, fill in `about`.

The earlier, much bigger plan (Next.js, database, OTP login and so on) was dropped on purpose.
It's still in git history at commit `68c506e` if it's ever needed.

# AI Session Log — 26i-3137 (Session 1)

---

## Prompt 1

You are joining an existing project with no memory of earlier sessions. PROJECT: "Crave Corner" is a multi-page restaurant ordering website for a university course project (a fictional restaurant in Islamabad, open daily 11 am to 12 am), built only with HTML5, CSS3, Bootstrap 5.3 from the jsDelivr CDN and vanilla JavaScript (no other frameworks or libraries, no jQuery). I am the student who owns the About Us & Gallery page and I am on my own git branch. The other pages are already finished and the site must feel like one website. TASK: build pages/about.html with css/about.css and js/about.js, following my hand-drawn prototype. REFERENCE FILES (read first, do not modify): pages/reservation.html and pages/menu.html (copy the exact page template: the same head with the Playfair Display and Poppins fonts, Bootstrap CSS from the CDN, then ../css/style.css, then the page's own CSS; <header id="site-header"></header>; <main class="container py-5">; <footer id="site-footer" class="cc-footer mt-auto"></footer>; at the end of the body the Bootstrap bundle, ../js/layout.js and then the page's own script), css/style.css (colour variables and shared classes such as cc-card, btn-cc-primary, btn-cc-secondary, cc-price) and js/layout.js (injects the shared header and footer, which already link to pages/about.html), css/reservation.css and css/menu.css for spacing and card styling. Then list images/menu to confirm the photo files named below exist. PROTOTYPE, top to bottom: the page title; Section 1, "Our Story": a large photo on the left and on the right the heading "Our Story", a short text and a "View Menu" button; Section 2, "Why Choose Us?": three boxes titled Fresh Ingredients, Delicious Food and Friendly Service; Section 3, "Our Gallery": a grid of photo tiles, each with a label under it, with the note "Click an image to enlarge"; clicking a tile enlarges the image. BUILD THIS, editing and creating only pages/about.html, css/about.css and js/about.js (and an images/gallery/.gitkeep if the folder does not exist): (1) pages/about.html: title "About Us & Gallery | Crave Corner", an h1 "About Us & Gallery" with the same heading style as the other pages, then three empty containers filled by JavaScript for the story, the reasons and the gallery, plus one Bootstrap modal (id galleryModal, modal-dialog-centered modal-lg, aria-labelledby set) for the enlarged image containing: a title, the large image, a caption, a "Previous" button, a "Next" button, a counter such as "3 of 8" and a close button. Use semantic HTML (section, h2, figure, figcaption). (2) js/about.js: define const STORY and const REASONS and const GALLERY at the top and render everything from them, with no content typed into the HTML. STORY: heading "Our Story", tagline "Fresh food, delicious meals and a welcoming place for everyone.", text "Crave Corner started with a simple idea: great burgers, pizzas and pastas made from fresh ingredients, served fast in a place where everyone feels welcome. Every dish on our menu is prepared to order, from the Crave Zinger Burger to our Four Cheese Pizza, and we are open every day from 11 am to 12 am in Islamabad.", photo ../images/menu/crave-zinger-burger.webp (alt "Crave Zinger Burger on a wooden board", width 800 and height 600, no lazy loading), and a btn-cc-primary link "View Menu" to menu.html. On desktop the photo is on the left and the text on the right in two columns; on mobile the photo comes first. REASONS (three cards in the cc-card style, 1 column on mobile and 3 on desktop, each with a small round accent circle holding an inline SVG check mark, a title and a sentence): "Fresh Ingredients" - "Everything is prepared to order with fresh ingredients, never reheated."; "Delicious Food" - "From crispy zingers to cheesy pizzas, every dish is made to satisfy your craving."; "Friendly Service" - "Our team is here every day from 11 am to 12 am to make you feel at home." GALLERY, in this order, each with title, caption, image path and alt text: (a) Burgers - "Our towering Crave Tower Burger, stacked high and made to order." - ../images/menu/crave-tower-burger.webp - "A tall Crave Tower Burger with beef patties, cheese and bacon"; (b) Pizza - "Generously topped pizzas, like our Pepperoni Feast." - ../images/menu/pepperoni-feast-pizza.webp - "Pepperoni Feast Pizza on a serving tray"; (c) Shakes - "Thick, creamy shakes, including our Oreo Milkshake." - ../images/menu/oreo-milkshake.webp - "Oreo Milkshake topped with cream and chocolate sauce"; (d) Interior - "Step inside our warm, welcoming dining room." - ../images/gallery/interior.webp - "Inside the Crave Corner dining room"; (e) Pasta - "Comfort pasta, from baked lasagna to creamy alfredo." - ../images/menu/baked-lasagna.webp - "Baked lasagna with layers of meat sauce and melted cheese"; (f) Sides - "Loaded cheese fries, perfect for sharing." - ../images/menu/loaded-cheese-fries.webp - "Loaded cheese fries topped with melted cheese and jalapenos"; (g) Drinks - "Cold, fresh drinks like our Strawberry Lemonade." - ../images/menu/strawberry-lemonade.webp - "Strawberry Lemonade with ice and fruit slices"; (h) Wings - "Crispy, glazed wings served with a dipping sauce." - ../images/menu/crispy-wings-6-pcs.webp - "Glazed crispy chicken wings with a dipping sauce". Gallery layout: a Bootstrap grid with 2 columns on mobile and 4 on desktop; each tile is a real <button type="button"> containing the img (4:3, object-fit cover, rounded corners, width and height attributes 800 and 600, loading="lazy", alt text from the data) and the label below it, with a visible focus outline and a hover effect (slight lift) using only the colour variables, and aria-label "Enlarge photo: <title>". Show the note "Click an image to enlarge" under the heading. If any image fails to load (the Interior photo may not exist yet), call console.warn("Image not found: " + the failed URL) and remove that tile from the grid and from the lightbox list, so there is no broken-image icon and no empty tile; if no gallery image loads at all, show the message "Gallery photos are not available right now." (3) Lightbox: clicking a tile opens the Bootstrap modal showing that photo large with its title, caption and counter (for example "3 of 8", counted only over the tiles that loaded). The Previous and Next buttons and the keyboard Left and Right arrow keys move through the photos and wrap around at the ends; Escape and the close button close it (Bootstrap provides this), focus returns to the tile that opened it, and the image uses the alt text from the data. Use event delegation on the gallery container. (4) css/about.css: page-specific rules only, with no global selectors (body, html, main, a, button, img, h1 to h6, .container, .btn, .card), using only the colour variables from css/style.css and never hardcoded colours, and matching the spacing, headings, card style and buttons of the Menu and Reservation pages. The page must work on desktop and mobile. (5) Do not modify any other file (not layout.js, style.css, index.html or any other page, script or image), and do not add features, libraries, fonts or new pages. Keep the code simple and well commented so a student can explain every part, and leave no temporary files. VERIFY BEFORE YOU REPORT: re-read the three files from disk, confirm every image path in the data points to a file that exists in images/menu (and tell me whether images/gallery/interior.webp exists), check the script for syntax errors by reading it, and run git status and git diff --stat. Then reply with the changed files, anything you could not do, and the git diff --stat output. Do not say it is done unless the files exist.

## Response 1

I have created the About Us & Gallery page and its supporting stylesheet and script, following the template and conventions of [pages/menu.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/menu.html), [css/style.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/style.css), [css/menu.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/menu.css), and [js/layout.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/layout.js).

### Created Files
- [pages/about.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/about.html) — Uses the shared head (Playfair Display & Poppins, Bootstrap 5.3.3 CDN, `../css/style.css`, `../css/about.css`), `#site-header`, `<main class="container py-5">` with `<h1 class="mb-4">About Us &amp; Gallery</h1>`, three empty `<section>` containers (`#story-section`, `#reasons-section`, `#gallery-section`), the `#galleryModal` Bootstrap lightbox modal (`modal-dialog-centered modal-lg`), `#site-footer`, and the Bootstrap bundle, `../js/layout.js`, and `../js/about.js`.
- [css/about.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/about.css) — Page-specific `.cc-*` rules using only CSS variables from `css/style.css` (no global selectors or hardcoded colours), responsive 2-column/4-column gallery grid, 4:3 `object-fit: cover` tiles, hover lift, and `:focus-visible` outlines.
- [js/about.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/about.js) — Defines `const STORY`, `const REASONS`, and `const GALLERY` at the top, renders all three sections with semantic HTML (`section`, `h2`, `figure`, `figcaption`), removes failed gallery images with `console.warn("Image not found: " + item.image)` (showing `"Gallery photos are not available right now."` if none load), and implements the Bootstrap modal lightbox with event delegation, Previous/Next wrapping, Left/Right arrow key navigation, counter (`"X of Y"`), and focus restoration.
- [images/gallery/.gitkeep](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/images/gallery/.gitkeep) — Created because `images/gallery/` did not exist.

### Things That Could Not Be Completed / Verified on This Branch
- **Reference files not present on this branch:** `pages/reservation.html` and `css/reservation.css` do not exist on branch `i263137`, so [pages/menu.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/menu.html) and [css/menu.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/menu.css) were used as the reference template and styling.
- **Image files not present on this branch:** `images/menu/` does not exist on branch `i263137`, and `images/gallery/interior.webp` does not exist yet (so none of the `.webp` image paths could be confirmed on disk in this branch).
- **Automated JS CLI check:** `node` is not installed in this environment (`NODE_NOT_FOUND`), so `js/about.js` syntax was verified by re-reading the full file from disk.

### `git status` and `git diff --stat` Output
```text
On branch i263137
Your branch is up to date with 'origin/i263137'.

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	css/about.css
	images/gallery/
	js/about.js
	pages/about.html

nothing added to commit but untracked files present (use "git add" to track)
---
```
(`git diff --stat` returned empty output because all four created files are untracked and no existing tracked files were modified.)

---

## Prompt 2

My branch was outdated, so after merging it, the current task i gave you was "undone" i want you to redo the same task and make the about us and gallery page

## Response 2

I have recreated the About Us & Gallery page on the updated branch, matching [pages/reservation.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/reservation.html), [pages/menu.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/menu.html), [css/style.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/style.css), [css/reservation.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/reservation.css), [css/menu.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/menu.css), and [js/layout.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/layout.js).

### Created Files
- [pages/about.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/about.html) — Uses the shared head (Playfair Display & Poppins fonts, Bootstrap 5.3.3 CDN, `../css/style.css`, `../css/about.css`), `#site-header`, `<main class="container py-5">` with `<h1 class="mb-4">About Us &amp; Gallery</h1>`, three empty `<section>` containers (`#story-section`, `#reasons-section`, `#gallery-section`), the `#galleryModal` Bootstrap lightbox modal (`modal-dialog-centered modal-lg`, `aria-labelledby="galleryModalTitle"`), `#site-footer`, and the Bootstrap bundle, `../js/layout.js`, and `../js/about.js`.
- [css/about.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/about.css) — Page-specific `.cc-*` rules using only CSS variables from `css/style.css` (no global selectors or hardcoded colours), responsive 2-column mobile / 4-column desktop gallery grid, 4:3 `object-fit: cover` thumbnails, hover lift, and `:focus-visible` outlines.
- [js/about.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/about.js) — Defines `const STORY`, `const REASONS`, and `const GALLERY` at the top, renders all three sections with semantic HTML (`section`, `h2`, `figure`, `figcaption`), removes failed gallery images with `console.warn("Image not found: " + item.image)` (showing `"Gallery photos are not available right now."` if none load), and powers the Bootstrap modal lightbox with event delegation, Previous/Next wrapping, Left/Right arrow key navigation, counter (`"X of Y"`), and focus restoration.

### Image Verification
- Confirmed all 8 `images/menu/*.webp` files referenced in `STORY` and `GALLERY` exist on disk:
  - `images/menu/crave-zinger-burger.webp`
  - `images/menu/crave-tower-burger.webp`
  - `images/menu/pepperoni-feast-pizza.webp`
  - `images/menu/oreo-milkshake.webp`
  - `images/menu/baked-lasagna.webp`
  - `images/menu/loaded-cheese-fries.webp`
  - `images/menu/strawberry-lemonade.webp`
  - `images/menu/crispy-wings-6-pcs.webp`
- `images/gallery/` already exists with `.gitkeep`, and `images/gallery/interior.webp` does **not** exist yet (so the `error` handler in `js/about.js` will cleanly exclude it from the grid and lightbox until the photo is added).

### `git status` and `git diff --stat` Output
```text
On branch i263137
Your branch is up to date with 'origin/i263137'.

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	css/about.css
	images/gallery/
	js/about.js
	pages/about.html

nothing added to commit but untracked files present (use "git add" to track)
---
```
(`git diff --stat` returned empty output because all created files are untracked and no existing tracked files were modified.)

---

## Prompt 3

You are joining an existing project with no memory of earlier sessions. PROJECT: "Crave Corner" is a multi-page restaurant ordering website for a university course project (a fictional restaurant in Islamabad, open daily 11 am to 12 am), built only with HTML5, CSS3, Bootstrap 5.3 from the jsDelivr CDN and vanilla JavaScript (no other frameworks or libraries, no jQuery). I am the student who owns the "Contact Us & Location" page and I am on my own git branch. The other pages are already finished and the site must feel like one website.

TASK: build pages/contact.html with css/contact.css and js/contact.js, following my hand-drawn prototype (attached image, a photo of a sheet turned sideways, titled "2- Contact & Location (Desktop)").

STEP 0, CHECK THE BRANCH: run git status and git branch --show-current. Confirm these files exist: pages/reservation.html, pages/menu.html, pages/checkout.html, css/style.css, css/reservation.css, css/checkout.css, js/layout.js, js/checkout.js. If any are missing, STOP and tell me (my branch may be outdated); do not recreate them. Then search js/layout.js for "contact" and note the exact page filename the shared header and footer link to. Use that filename for my three files (it should be pages/contact.html; if it differs, use the layout's name, keep css/ and js/ names matching, and tell me). Never edit layout.js.

REFERENCE FILES (read once, do not modify): pages/reservation.html and pages/menu.html (copy the exact page template: the same head with the Playfair Display and Poppins fonts, Bootstrap CSS from the CDN, then ../css/style.css, then the page's own CSS; <header id="site-header"></header>; <main class="container py-5">; <footer id="site-footer" class="cc-footer mt-auto"></footer>; at the end of the body the Bootstrap bundle, ../js/layout.js and then the page's own script). css/style.css (read the colour variable names and shared classes such as cc-card, cc-input, btn-cc-primary, btn-cc-secondary, cc-alert-success, cc-alert-error). pages/reservation.html + css/reservation.css for the form-card look and success message. pages/checkout.html + css/checkout.css + js/checkout.js for the inline validation pattern (error text under each field, "Looks good" valid text, aria attributes).

PROTOTYPE, desktop, top to bottom: the shared header; the page title "Contact Us" centred; Row 1 with two cards side by side: LEFT card "Get in Touch" listing Address (Islamabad), Phone (03XX-XXXXXXX style number), Email (the restaurant email), Opening hours, and a status line with a dot reading "Open Now"; RIGHT card "Send a Message" with the fields Full Name, Email Address, Your Message and a "Send Message" button. The prototype notes "Form validates input before submission". Row 2: a heading "Find Us" and a large map card showing a street-grid map with a location pin labelled "Crave Corner", with a "Get Directions" button under it. Then the shared footer. On mobile (not drawn), stack everything in one column in this order: Get in Touch, Send a Message, Find Us.

BUILD THIS, creating only pages/contact.html, css/contact.css and js/contact.js:

(1) pages/contact.html: title "Contact Us & Location | Crave Corner"; h1 "Contact Us" centred, same heading style as the other pages. Row 1 uses Bootstrap grid col-12 col-lg-6, with both cards equal height (h-100). Left column: <section id="contactInfoCard" aria-labelledby="..."> as an empty container filled by JavaScript. Right column: a cc-card <section> with h2 "Send a Message" and <form id="contactForm" novalidate> containing, with real <label for> elements: input#contactName (type text, autocomplete name), input#contactEmail (type email, autocomplete email), textarea#contactMessage (rows 5, maxlength 500), a <p> under each field for the error and one for the valid text (same pattern as checkout), and <button type="submit" class="btn btn-cc-primary">Send Message</button>. Above the form put <div id="contactSuccess" class="cc-alert-success d-none" role="status" aria-live="polite"></div>. Row 2: <section> with h2 "Find Us", then a cc-card containing an inline <svg role="img" aria-label="Map showing the Crave Corner location in Islamabad"> and a link <a id="getDirectionsBtn" class="btn btn-cc-primary" target="_blank" rel="noopener noreferrer">Get Directions</a>. Use semantic HTML.

(2) The map: draw a simple stylised street map in inline SVG (viewBox about 0 0 800 360, width 100%, height auto): a rounded background rectangle, a few horizontal and vertical road lines forming a grid like the prototype, a couple of block shapes, and a teardrop pin with a circle in its centre, plus the text "Crave Corner" beside the pin. Style every SVG part with CSS classes in contact.css that use the colour variables; no colour attributes in the SVG except fill="none". No external map, iframe, library or API.

(3) js/contact.js: define at the top, with comments, const CONTACT = { address: "Islamabad, Pakistan", phone: "0300-1234567", email: "hello@cravecorner.com" }, const HOURS = { openHour: 11, closeHour: 24, label: "11:00 AM - 12:00 AM, every day" }, const TIME_ZONE = "Asia/Karachi", and const MESSAGES for every validation message. Render the Get in Touch card from these constants (h2 "Get in Touch", then labelled rows; phone as a tel: link, email as a mailto: link, no innerHTML with unsafe data). Status line: work out the current hour in Asia/Karachi with Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "numeric", hourCycle: "h23" }) and parseInt so midnight is 0, not 24. Open when hour >= openHour and hour < closeHour. Show a coloured dot plus "Open Now", otherwise "Closed Now - opens at 11:00 AM". Update on load and every 60 seconds. Colours come from existing variables only. Set the Get Directions href to https://www.google.com/maps/dir/?api=1&destination= plus encodeURIComponent("Crave Corner, " + CONTACT.address).

(4) Form validation (rules, all on trimmed values): Full Name is required, 3 to 50 characters, letters, spaces, apostrophes, hyphens and full stops only; Email is required and must match a simple pattern such as /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; Message is required, at least 10 characters (maxlength 500 is on the textarea). Validate all fields on submit with preventDefault. After a field has been left once (blur), re-validate it on every input. Show the message under the field, set aria-invalid and aria-describedby, and show "Looks good" when valid, matching the checkout pattern. If any field is invalid, focus the first invalid one and do not submit. If all are valid, there is no backend: show in #contactSuccess "Thank you, <first name>! Your message has been sent. We will get back to you soon." (set with textContent), reset the form and clear all error and valid states. Do not use localStorage, fetch or any storage.

(5) css/contact.css: page-specific rules only, every class prefixed cc-contact-, no global selectors (body, html, main, a, button, img, svg, h1 to h6, .container, .btn, .card), no hardcoded colours at all (no hex, rgb or hsl; only the variables from css/style.css), spacing, headings, card style and buttons matching the Menu and Reservation pages. Visible :focus-visible outlines on the form fields and links. If a class I need exists only in another page's CSS, recreate it with the cc-contact- prefix; never edit another page's CSS. It must work on desktop and mobile.

(6) Do not modify any other file (not layout.js, style.css, index.html, other pages, scripts or images). Do not add features, libraries, fonts, images or pages (no captcha, no extra sections, no social links). Keep the code simple and well commented so a student can explain every part. Leave no temporary files. Keep any plan or task list to a few lines, and do not open a browser or take screenshots.

VERIFY BEFORE YOU REPORT (one pass): re-read the three files from disk; run node --check js/contact.js if node is available, otherwise check the syntax by reading; confirm every id used in the JS (contactInfoCard, contactForm, contactName, contactEmail, contactMessage, contactSuccess, getDirectionsBtn and the error/valid ids) exists in the HTML; run grep -nE "#[0-9a-fA-F]{3,8}|rgb|hsl" css/contact.css and confirm it prints nothing; walk through the open/closed logic for hours 0, 10, 11 and 23 and tell me the result for each. Then run git status --short and wc -l on the three files. Because the files are new, git diff --stat will not list them, so use git status --short to show them as untracked and confirm nothing else changed. Do not commit. Reply with: the three files, the exact layout.js contact filename you found, anything you could not do, and the git status output. Do not say it is done unless the files exist on disk.

## Response 3

I have created the Contact Us & Location page on branch `i263137`, matching [js/layout.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/layout.js), [pages/reservation.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/reservation.html), [pages/menu.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/menu.html), [pages/checkout.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/checkout.html), and [css/style.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/style.css).

### Exact `js/layout.js` Contact Filename
- `contact.html` (linked as `pages/contact.html` from root and `contact.html` from inside `pages/`).

### Created Files
- [pages/contact.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/contact.html) (`174` lines) — Uses the shared head (Playfair Display & Poppins, Bootstrap 5.3.3 CDN, `../css/style.css`, `../css/contact.css`), `#site-header`, `<main class="container py-5">` with centred `<h1>Contact Us</h1>`, Row 1 (`col-12 col-lg-6` equal-height cards: empty `#contactInfoCard` on the left, `Send a Message` form `#contactForm` with `#contactSuccess` above it on the right), Row 2 (`Find Us` section with inline SVG street-grid map and `#getDirectionsBtn`), `#site-footer`, and the Bootstrap bundle, `../js/layout.js`, and `../js/contact.js`.
- [css/contact.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/contact.css) (`213` lines) — All rules use `.cc-contact-*` classes only, no global selectors, no hardcoded colours (`Select-String` for `#[0-9a-fA-F]{3,8}|rgb|hsl` returned zero matches), and `:focus-visible` outlines on inputs, links, and the directions button.
- [js/contact.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/contact.js) (`416` lines) — Defines `CONTACT`, `HOURS`, `TIME_ZONE`, and `MESSAGES` at the top, renders `Get in Touch` with `tel:` / `mailto:` links and live `Asia/Karachi` status updated on load and every 60 seconds, sets `#getDirectionsBtn` `href`, and validates `#contactName`, `#contactEmail`, and `#contactMessage` on blur/input/submit with `aria-invalid`, `aria-describedby`, `"Looks good"`, focus on first invalid field, and `#contactSuccess` confirmation without storage or `fetch`.

### Open / Closed Logic Walkthrough (`currentHour >= 11 && currentHour < 24`)
- Hour `0` (12:00 AM): `0 >= 11` is `false` → `"Closed Now - opens at 11:00 AM"`
- Hour `10` (10:00 AM): `10 >= 11` is `false` → `"Closed Now - opens at 11:00 AM"`
- Hour `11` (11:00 AM): `11 >= 11 && 11 < 24` is `true` → `"Open Now"`
- Hour `23` (11:00 PM): `23 >= 11 && 23 < 24` is `true` → `"Open Now"`

### Things That Could Not Be Done
- **Automated JS CLI check:** `node` is not installed in this environment (`NODE_NOT_FOUND`), so `js/contact.js` syntax and ID matching were verified by re-reading the file from disk.

### `git status --short` Output
```text
?? css/contact.css
?? js/contact.js
?? pages/contact.html
```

---

## Prompt 4

You are joining an existing project with no memory of earlier sessions. PROJECT: "Crave Corner" is a multi-page restaurant ordering website for a university course project (a fictional restaurant in Islamabad, open daily 11 am to 12 am), built only with HTML5, CSS3, Bootstrap 5.3 from the jsDelivr CDN and vanilla JavaScript (no other frameworks or libraries, no jQuery). I am the student who owns the "Customer Reviews & FAQs" page and I am on my own git branch. The other pages are already finished and the site must feel like one website.

TASK: build the Reviews & FAQ page (one HTML file, one CSS file, one JS file) following my hand-drawn prototype (attached image, "3. Reviews & FAQ (Desktop)").

STEP 0, CHECK THE BRANCH AND THE FILENAME: run git status and git branch --show-current. Confirm these exist: pages/reservation.html, pages/menu.html, pages/catering.html, pages/checkout.html, css/style.css, css/checkout.css, js/layout.js, js/checkout.js. If any are missing, STOP and tell me (my branch may be outdated); do not recreate them. Then search js/layout.js for "faq" and "review" and note the exact page filename (and any #fragment) that the shared header and footer link to for FAQs. Use that filename for my three files (for example pages/faq.html + css/faq.css + js/faq.js: same basename in all three). If the layout links to a fragment such as #faqs, give my FAQ section that id. If nothing in layout.js links to such a page, use pages/reviews-faq.html, css/reviews-faq.css, js/reviews-faq.js and tell me. Never edit layout.js. Also grep the js/ folder for localStorage keys so you follow the cc_ naming style and do not collide with cc_cart, cc_last_order or any other existing key.

REFERENCE FILES (read once, do not modify): pages/reservation.html and pages/menu.html (copy the exact page template: the same head with the Playfair Display and Poppins fonts, Bootstrap CSS from the CDN, then ../css/style.css, then the page's own CSS; <header id="site-header"></header>; <main class="container py-5">; <footer id="site-footer" class="cc-footer mt-auto"></footer>; at the end of the body the Bootstrap bundle, ../js/layout.js and then the page's own script). css/style.css (read the colour variable names and shared classes such as cc-card, cc-input, btn-cc-primary, btn-cc-secondary, cc-alert-success). pages/menu.html + css/menu.css for the filter-button bar pattern (btn-cc-primary for the active filter, btn-cc-secondary for the others, aria-pressed). pages/catering.html + css/catering.css for the section-heading style. pages/checkout.html + css/checkout.css + js/checkout.js for the inline validation pattern (error text under each field, "Looks good" valid text, aria attributes).

PROTOTYPE, desktop: the shared header, then two equal columns separated by a thin vertical divider, then the shared footer. LEFT column "Customer Reviews": the heading; an average-rating line (a row of stars plus a number like "3/5"); a filter bar "Filter: All | 5★ | 4★ | 3★ | 2★ | 1★"; a list of review boxes, each showing the reviewer's name, their star rating and their comment (for example "Ali - 5 stars - Loved the burgers!" and "Sara - 4 stars - Good food and service."); then a "Write a Review" box with Your name, Rating (five clickable stars), Your comment and a "Submit Review" button. RIGHT column "FAQs": the heading and four question boxes: "Do you offer delivery?" (drawn open, showing the answer "Yes, online ordering is available"), "Can I reserve a table? +", "What are payment options? +", "What are opening hours? +". The prototype note says "Click to expand answer!". On mobile (not drawn) stack the columns: Customer Reviews first, then FAQs.

BUILD THIS, creating only the three files:

(1) HTML: title "Customer Reviews & FAQs | Crave Corner". Add one h1 "Customer Reviews & FAQs" with the Bootstrap class visually-hidden (the prototype has no page title, but the page needs one h1). Then a Bootstrap row (g-5) with two columns col-12 col-lg-6; add a divider between them on desktop only (a border using a colour variable, in my CSS). Left column <section aria-labelledby="reviewsHeading"> with h2#reviewsHeading "Customer Reviews", then empty containers: div#reviewsSummary (average), div#reviewFilters (role="group" aria-label="Filter reviews by rating"), div#reviewsList (aria-live="polite"). Below them a cc-card <section> "Write a Review" with form#reviewForm novalidate containing: label + input#reviewName (type text, autocomplete name); <fieldset> with <legend>Rating</legend> and five radio inputs (name="rating", values 1 to 5, each with its own <label> showing a star character, the radio visually hidden but keyboard-focusable); label + textarea#reviewComment (rows 4, maxlength 300); an error <p> and a valid <p> under each field (same pattern as checkout); button type="submit" class="btn btn-cc-primary" "Submit Review"; and below the form div#reviewStatus (role="status", aria-live="polite"). Right column <section aria-labelledby="faqHeading"> (id "faqs" if the layout needs a fragment) with h2#faqHeading "FAQs", a helper line "Click a question to expand its answer.", and an empty div#faqAccordion. Use semantic HTML.

(2) JS: define const REVIEWS, const FAQS, const STORAGE_KEY = "cc_reviews" (or another cc_ name that does not collide) and const FILTER_OPTIONS at the top, and render from them. REVIEWS (seed data, in this order): Ali 5 "Loved the burgers!"; Sara 4 "Good food and service."; Hamza 5 "The Four Cheese Pizza was hot and fresh, and delivery was quick."; Zainab 4 "Great pasta and a really friendly team. Will order again."; Bilal 3 "Food was tasty but my order took a little longer than expected."; Maryam 5 "Crispy wings and the Oreo Milkshake are my go-to every weekend."; Usman 2 "Fries arrived a bit cold, but the staff fixed it quickly." FAQS, each with question and answer: "Do you offer delivery?" - "Yes, online ordering is available. Add your favourite dishes to the cart and choose Delivery or Pickup at checkout."; "Can I reserve a table?" - "Yes. Use the Reservation page to choose a date and time, check the available slots and book a table for up to 12 guests."; "What are payment options?" - "At checkout you can pay with Cash on Delivery, Credit/Debit Card or Digital Wallet."; "What are opening hours?" - "We are open every day from 11 am to 12 am."

Reviews: the list shown is the user-submitted reviews from localStorage (newest first) followed by the seed REVIEWS. Reading from localStorage must be inside try/catch, must check the data is an array of objects with a string name, an integer rating from 1 to 5 and a string comment, and must ignore anything corrupted. Store only the user-submitted reviews, never the seed ones, and never touch any other localStorage key. Render each review as a box in the cc-card style with the name, a star row (role="img", aria-label "4 out of 5 stars", filled stars for the rating and outline stars for the rest, using the characters ★ and ☆ coloured with colour variables) and the comment. Build user text with textContent or createTextNode, NEVER innerHTML, so a name or comment containing HTML cannot inject code. The summary shows the star row for the rounded average, the average to one decimal as "4.0 / 5" and the count, for example "7 reviews" (singular "1 review"), calculated from all reviews, not typed in. Filters: buttons All, 5★, 4★, 3★, 2★, 1★ built from FILTER_OPTIONS, with btn-cc-primary on the active one and btn-cc-secondary on the others, aria-pressed kept in sync, using event delegation on #reviewFilters. If a filter has no reviews, show "No reviews with this rating yet." in the list area.

FAQ: render a Bootstrap accordion from FAQS inside #faqAccordion (accordion-item, h3.accordion-header, button.accordion-button with data-bs-toggle="collapse", data-bs-target, aria-expanded and aria-controls, and a div.accordion-collapse.collapse with data-bs-parent="#faqAccordion" and an accordion-body). The first item starts open, as drawn; the other three start collapsed. Only one is open at a time.

Form validation (all on trimmed values): Name is required, 2 to 40 characters, letters, spaces, apostrophes, hyphens and full stops only; Rating is required (one of the five radios must be selected, error "Please select a star rating."); Comment is required, at least 10 characters (maxlength 300 on the textarea). Put every message in a const MESSAGES at the top. Validate all fields on submit with preventDefault; after a field has been left once (blur or change), re-validate it live. Show errors under the field with aria-invalid and aria-describedby, and "Looks good" when valid, like the checkout page. If anything is invalid, focus the first invalid field and do not save. The star radios light up all stars up to the selected value when changed (JS adds and removes a class), with a visible focus outline on the focused star via input:focus-visible + label. If everything is valid: create {name, rating, comment}, put it at the top of the stored list, save to localStorage inside try/catch (if saving fails, still show the review for this visit), reset the form and the stars, clear all error and valid states, set the filter back to All, re-render the summary, filters and list, and show in #reviewStatus "Thank you, <name>! Your review has been added." (set with textContent).

(3) CSS: page-specific rules only, every class prefixed with cc-reviews- or cc-faq-, no global selectors (body, html, main, a, button, img, h1 to h6, .container, .btn, .card, and no bare .accordion or .accordion-button), no hardcoded colours at all (no hex, rgb or hsl; only the variables from css/style.css), spacing, headings, card style and buttons matching the Menu, Catering and Reservation pages. Restyle the Bootstrap accordion ONLY under a .cc-faq-accordion parent class: override Bootstrap's --bs-accordion-* CSS variables with the project colour variables so no default Bootstrap blue appears (background, text, border, active background, active text, focus ring), and replace the chevron icon with a plus: .cc-faq-accordion .accordion-button::after { background-image: none; content: "+"; transform: none; } and the same for .accordion-button:not(.collapsed)::after with content "\2212" (a minus sign). Visible :focus-visible outlines on filter buttons, the form fields, the star labels and the accordion buttons. Desktop: two columns with a vertical divider; below the lg breakpoint: one column, no divider. It must work on desktop and mobile.

(4) Do not modify any other file (not layout.js, style.css, index.html, other pages, scripts or images). Do not add features, libraries, fonts, images or pages (no login check, no admin, no delete or edit review, no sorting, no pagination). Keep the code simple and well commented so a student can explain every part. Leave no temporary files. Keep any plan or task list to a few lines, and do not open a browser or take screenshots.

VERIFY BEFORE YOU REPORT (one pass): re-read the three files from disk; run node --check on the JS file if node is available, otherwise check the syntax by reading; confirm every id used in the JS exists in the HTML (reviewsSummary, reviewFilters, reviewsList, reviewForm, reviewName, reviewComment, reviewStatus, faqAccordion and the error and valid ids); run grep -nE "#[0-9a-fA-F]{3,8}|rgb|hsl" on the CSS file and confirm it prints nothing; grep for innerHTML in the JS and confirm none of it ever receives a name or a comment; check the average of the seed data comes out as 4.0 / 5 with 7 reviews; tell me what the list shows when the 1★ filter is selected and when 5★ is selected (how many reviews). Then run git status --short and wc -l on the three files. Because the files are new, git diff --stat will not list them, so use git status --short to show them as untracked and confirm nothing else changed. Do not commit. Reply with: the three files, the exact layout.js FAQ link you found, anything you could not do, and the git status output. Do not say it is done unless the files exist on disk.

## Response 4

I have created the Customer Reviews & FAQs page on branch `i263137`, matching [js/layout.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/layout.js), [pages/reservation.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/reservation.html), [pages/menu.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/menu.html), [pages/catering.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/catering.html), [pages/checkout.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/checkout.html), and [css/style.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/style.css).

### Exact `js/layout.js` FAQ Link Found
- `reviews.html` (`{ label: "Reviews &amp; FAQ", file: "reviews.html", href: paths.toPages + "reviews.html" }` at line 192 of `js/layout.js`, with no `#fragment`).

### Created Files
- [pages/reviews.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/reviews.html) (`150` lines) — Uses the shared head (Playfair Display & Poppins, Bootstrap 5.3.3 CDN, `../css/style.css`, `../css/reviews.css`), `#site-header`, `<main class="container py-5">` with `<h1 class="visually-hidden">Customer Reviews &amp; FAQs</h1>`, two `col-12 col-lg-6` columns (`g-5`) with `#reviewsSummary`, `#reviewFilters`, `#reviewsList`, `#reviewForm` (with `#reviewName`, `#rating1`–`#rating5`, `#reviewComment`, error/valid `<p>` elements, `#reviewStatus`), and `#faqAccordion`, followed by `#site-footer`, the Bootstrap bundle, `../js/layout.js`, and `../js/reviews.js`.
- [css/reviews.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/reviews.css) (`293` lines) — All rules use `.cc-reviews-*` or `.cc-faq-*` classes (and Bootstrap accordion overrides scoped under `.cc-faq-accordion` with `+` and `−` pseudo-elements), no global selectors, no hardcoded colours (`Select-String` for `#[0-9a-fA-F]{3,8}|rgb|hsl` returned zero matches), desktop vertical divider at `min-width: 992px`, and `:focus-visible` outlines.
- [js/reviews.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/reviews.js) (`664` lines) — Defines `REVIEWS`, `FAQS`, `STORAGE_KEY = "cc_reviews"`, `FILTER_OPTIONS`, and `MESSAGES` at the top; uses `textContent` / `createElement` only (`Select-String` for `innerHTML` returned zero matches); safely loads/saves user reviews in `localStorage` inside `try/catch`; renders the summary, event-delegated filter bar, inline form validation with 5-star radio picker, and the Bootstrap FAQ accordion (first item open).

### Seed Data Verification
- **Average & Count:** `(5 + 4 + 5 + 4 + 3 + 5 + 2) / 7 = 28 / 7 = 4.0` → `"4.0 / 5"` and `"(7 reviews)"`.
- **`1★` filter selected:** `0` seed reviews match, so `#reviewsList` displays `"No reviews with this rating yet."`.
- **`5★` filter selected:** `3` seed reviews match (`Ali`, `Hamza`, `Maryam`).

### Things That Could Not Be Done
- **Automated JS CLI check:** `node` is not installed in this environment (`NODE_NOT_FOUND`), so `js/reviews.js` syntax and ID matching were verified by re-reading the file from disk.

### `git status --short` Output
```text
?? css/reviews.css
?? js/reviews.js
?? pages/reviews.html
```

---

## Prompt 5

In the About us and Gallery page, add a button next to "View Menu", which when pressed scrolls down fast to the images below where the gallery is 
Add an appropriate text for the button so a visitor to website is not confused

## Response 5

I have added a **"View Gallery"** button (`btn btn-cc-secondary`) next to **"View Menu"** in [js/about.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/about.js):

- **Label & Styling:** `"View Gallery"` styled with `btn btn-cc-secondary` inside a `d-flex flex-wrap gap-2` container alongside `"View Menu"`.
- **Behaviour:** Links to `#gallery-section` and smoothly scrolls down to the **Our Gallery** section when clicked.

---

## Prompt 6

Add a "Write a Review" button to the Reviews & FAQ page that jumps to the review form. In testing, people couldn't find where to leave a star rating.

- HTML: give the Write a Review card section id="writeReviewCard" and class cc-reviews-write-card if it has none.
- JS: in the function that renders #reviewsSummary, add on the right side of the summary card <button type="button" id="writeReviewBtn" class="btn btn-cc-primary cc-reviews-write-btn" aria-label="Jump to the Write a Review form">Write a Review</button>. The summary is re-rendered on every submit and filter change, so use ONE delegated click listener on #reviewsSummary, attached once outside the render function, checking event.target.closest("#writeReviewBtn"). On click: scrollIntoView({ behavior, block: "start" }) on #writeReviewCard, where behavior is "auto" if prefers-reduced-motion is set and "smooth" otherwise, then focus({ preventScroll: true }) on #reviewName.
- CSS: make the summary card a flex row (wrap, space-between, align-items center, gap) with the stars and count on the left and the button on the right; below the sm breakpoint the button goes on its own line at full width. Add scroll-margin-top to .cc-reviews-write-card (about 6rem if the header is sticky, otherwise 1rem). Colour variables only, no new global selectors.
- Touch nothing else. Check the click handler survives a re-render, run node --check on the JS, then git status --short. Don't commit.

## Response 6

Added the **"Write a Review"** jump button to the Reviews & FAQ page:

- [pages/reviews.html](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/pages/reviews.html): Added `id="writeReviewCard"` and class `cc-reviews-write-card` to the Write a Review `<section>`.
- [js/reviews.js](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/js/reviews.js):
  - Updated `renderSummary()` to group the stars/score/count on the left (`.cc-reviews-summary-left`) and render `<button type="button" id="writeReviewBtn" class="btn btn-cc-primary cc-reviews-write-btn" aria-label="Jump to the Write a Review form">Write a Review</button>` on the right.
  - Added `initWriteReviewJump()` (called once on `DOMContentLoaded`) with a single delegated `click` listener on `#reviewsSummary` checking `event.target.closest("#writeReviewBtn")`, so it survives re-renders on submit and filter changes. It scrolls `#writeReviewCard` into view (`"auto"` when `prefers-reduced-motion: reduce)` matches, `"smooth"` otherwise) and calls `focus({ preventScroll: true })` on `#reviewName`.
- [css/reviews.css](file:///C:/Users/AC02/Documents/GitHub/SE-C_Group03_CraveCorner/css/reviews.css): Updated `.cc-reviews-summary` with `justify-content: space-between`, added `.cc-reviews-summary-left`, `.cc-reviews-write-btn:focus-visible`, full-width `.cc-reviews-write-btn` below `576px`, and `scroll-margin-top: 1rem` on `.cc-reviews-write-card` using colour variables only.

### Verification
- `node --check`: `NODE_NOT_FOUND` (`node` is not installed in this environment).
- `git status --short`:
```text
 M css/reviews.css
 M js/reviews.js
 M pages/reviews.html
```

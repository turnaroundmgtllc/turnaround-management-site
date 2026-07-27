# Turnaround Management — website

The website for Turnaround Management, LLC (Dayton, Ohio). Built by CTRL TECH for the
Miami Valley Urban League Dayton Digital program. This repository transfers to the
owner at handoff.

Live site: https://turnaround-management.netlify.app
Content editor: https://turnaround-management.netlify.app/admin

---

## Editing the site

You do not need to touch code to change anything on this site.

Go to **/admin**, sign in with GitHub, and edit any section. Every heading, paragraph,
list item, question, answer, and photo on the page is a field there. When you press
Publish, the change is saved and the site rebuilds itself. It usually takes about a
minute to show up.

If something looks wrong after an edit, nothing is lost. Every change is saved with a
history, so it can always be put back the way it was.

### Three things to leave alone

1. **The legal disclaimer.** "Turnaround Management is a buyer purchasing for its own
   account. It is not a licensed real estate brokerage and does not represent sellers."
   This sentence has to stay on the site, and it appears twice. It is what keeps the
   site clear that you buy for your own account. Talk to your attorney before changing
   a word of it.

2. **The quiz answer codes.** In the "Three Questions" section each answer has a
   *Code* field next to its text. You can reword the answer as much as you like. Do not
   change the code: the site reads it to tell who is bringing you a property from who is
   asking about the mentoring, and it sends them to different places.

3. **Income and earnings claims.** Do not add a sentence anywhere that promises a
   specific amount of money, a return, or a guaranteed result from the mentoring. That
   is a legal line for coaching-type offers, not a style preference.

---

## Where things live

| What | Where |
|---|---|
| All the site's words and photos | `src/data/content.json` (edited through /admin) |
| Page layout | `src/App.jsx` |
| Styling | `src/index.css` |
| Photos | `public/assets/img/` |
| Photo licences | `public/assets/img/IMAGE-CREDITS.md` |
| Editor setup | `public/admin/config.yml` |

---

## Running it on your own computer

You only need this if you want to change layout or styling, not to edit words.

```bash
npm install
npm run dev
```

Then open the address it prints. To edit content locally, open `/admin` and click
**Work with Local Repository** — Sveltia reads and writes the repo folder directly
through the browser. Chromium browsers only (Chrome or Edge). There is no proxy server
to install; earlier CTRL TECH notes referenced `@sveltia/cms-proxy-server`, which does
not exist.

---

## Going live on a real domain

The one thing that changes at launch is the `SITE_URL` environment variable.

In Netlify, under **Site configuration > Environment variables**, add:

```
SITE_URL = https://yourdomain.com
```

Then trigger a deploy. That single variable switches the site from a hidden preview to
a public, searchable site: it sets the canonical link, the Open Graph tags, the sitemap,
`robots.txt`, and the CMS sign-in address, all at once.

This is deliberate. Two earlier sites in this program broke at launch because those
values lived in separate files and someone had to remember to edit each one. One went
live still telling Google its real address was a temporary preview URL; another went
live still marked "do not index" and never appeared in search at all. Here there is one
variable and nothing to remember.

---

## The contact form

The form is the only way anyone can reach the business through this site. There is no
phone number or email address published on the page, by design.

It runs on Netlify Forms. Submissions appear under **Forms** in the Netlify dashboard,
and an email goes out on every submission to the address set under
**Forms > Form notifications**.

Two things about it that are easy to break:

- The hidden `<form name="contact">` block in `index.html` is what Netlify reads to
  know the form exists. It looks like dead code. It is not. Delete it and every
  submission is silently thrown away with no error anywhere.
- Netlify only looks for forms when the site is built. Turning the Forms feature on in
  settings does nothing until the next deploy runs.

---

## Launch status (2026-07-27)

- Domain `turnaroundmanagementllc.com` is registered and pointed at this project.
- This repo was transferred to `turnaroundmgtllc` and made public the same day — Netlify's
  free plan only allows one recognized Git contributor on a private repo, and building
  under a shared repo needs it public (or `craigoj` linked under Netlify's own
  "manage Git contributors" setting, if this ever needs to go private again).
- Still needed on the Netlify project before the site is actually indexable and the CMS
  sign-in works: the `SITE_URL`, `OAUTH_CLIENT_ID`, and `OAUTH_CLIENT_SECRET` environment
  variables (Project configuration > Environment variables), then a redeploy.

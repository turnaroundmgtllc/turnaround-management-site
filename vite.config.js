import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import content from './src/data/content.json' with { type: 'json' }

const __dirname = dirname(fileURLToPath(import.meta.url))

/*
  ONE variable controls everything that has to change at launch: SITE_URL.

  Nothing about going live is hand-edited, because this program has shipped the same
  two bugs before and each came from a launch-time value living in its own file:

    • Lyons Dynasty (P55) — deployed to the real domain from a staging build, so every
      canonical, og:url and sitemap entry still named the throwaway preview subdomain.
      The entire local-SEO build accrued its authority to a URL we were about to delete.
    • Lawrence Insurance (P10) — launched still carrying noindex, invisible to Google.

  So:
    Preview (default):  no SITE_URL set     -> preview URL, noindex, robots Disallow
    Launch:             SITE_URL=https://…  -> real canonicals, indexable, real sitemap

  Set SITE_URL as a Netlify environment variable (Site configuration > Environment
  variables) and redeploy. Nothing else changes.
*/

const PREVIEW_URL = 'https://turnaround-management.netlify.app'
const SITE_URL = (process.env.SITE_URL || PREVIEW_URL).replace(/\/$/, '')
const IS_LIVE = SITE_URL !== PREVIEW_URL

const b = content.business

/*
  Schema. Deliberate omissions, each one a compliance decision, not an oversight:

  • No telephone, no email, no PostalAddress. The published site does not show a phone
    number or an email address anywhere (Craig, 2026-07-26 — form-only contact), and
    the office is a leased suite in a shared building, not a walk-in storefront. Schema
    that contradicts the visible page is worse than no schema.
  • No aggregateRating. No reviews have been collected.
  • No price on the mentoring program. Pricing is deferred to the free call, and a
    published number would contradict the FAQ.
  • FAQPage mirrors the visible FAQ verbatim. Google requires the match, and compliance
    requires that structured data never say something the page itself does not.
*/
function professionalServiceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: b.name,
    legalName: b.legalName,
    url: `${SITE_URL}/`,
    description: b.metaDescription,
    areaServed: { '@type': 'City', name: `${b.city}, Ohio` },
    founder: { '@type': 'Person', name: b.founderName },
    knowsAbout: [
      'Residential real estate investing',
      'Rental property acquisition',
      'Property turnaround',
      'Property management systems',
    ],
    makesOffer: [
      { '@type': 'Offer', name: 'Property acquisition conversation', price: '0', priceCurrency: 'USD' },
      { '@type': 'Offer', name: 'Free consultation', price: '0', priceCurrency: 'USD' },
      { '@type': 'Offer', name: 'Ongoing mentorship program' },
    ],
    disambiguatingDescription: b.disclaimer,
  }
}

function faqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

function esc(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function launchPlugin() {
  return {
    name: 'turnaround-management-launch-config',

    transformIndexHtml(html) {
      const head = [
        IS_LIVE
          ? '<meta name="robots" content="index, follow" />'
          : '<meta name="robots" content="noindex, nofollow" />',
        `<meta name="description" content="${esc(b.metaDescription)}" />`,
        `<link rel="canonical" href="${SITE_URL}/" />`,
        '<meta property="og:type" content="website" />',
        `<meta property="og:site_name" content="${esc(b.name)}" />`,
        `<meta property="og:title" content="${esc(b.metaTitle)}" />`,
        `<meta property="og:description" content="${esc(b.metaDescription)}" />`,
        `<meta property="og:url" content="${SITE_URL}/" />`,
        `<meta property="og:image" content="${SITE_URL}${content.hero.image}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        `<script type="application/ld+json">${JSON.stringify(professionalServiceSchema())}</script>`,
        `<script type="application/ld+json">${JSON.stringify(faqSchema())}</script>`,
      ].join('\n    ')

      // Replace the placeholder robots tag rather than appending a second one.
      return html.replace(/<meta name="robots"[^>]*\/?>/, head)
    },

    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: IS_LIVE
          ? `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
          : 'User-agent: *\nDisallow: /\n',
      })

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          `  <url><loc>${SITE_URL}/</loc><priority>1.0</priority></url>\n` +
          '</urlset>\n',
      })

      // The /admin CMS must never be indexed, on any domain, ever.
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: IS_LIVE
          ? '/admin/*\n  X-Robots-Tag: noindex, nofollow\n'
          : '/*\n  X-Robots-Tag: noindex, nofollow\n',
      })
    },

    // config.yml is copied verbatim from public/, so its URLs are substituted here
    // rather than by hand. If base_url still points at the preview after the domain
    // moves, the owner's "Sign in with GitHub" popup authenticates against the wrong
    // origin and the editor simply stops working for him.
    closeBundle() {
      const cfg = resolve(__dirname, 'dist/admin/config.yml')
      if (!existsSync(cfg)) return
      let text = readFileSync(cfg, 'utf8').replaceAll('__SITE_URL__', SITE_URL)
      // "Work with Local Repository" only does anything during local development.
      // In the live build it is just a second sign-in button that does nothing.
      if (IS_LIVE) text = text.replace(/^local_backend:\s*true\n\n?/m, '')
      writeFileSync(cfg, text)
    },
  }
}

export default defineConfig({
  plugins: [react(), launchPlugin()],
})

# Dalil — دليل · Your honest guide to UAE universities

A multilingual, mobile-first university **matcher** for students, parents and working professionals considering the UAE.
89 licensed institutions across all 7 emirates, 7 languages, 953 statically generated SEO pages.

**Stack:** Next.js 16 (App Router, static generation) · Tailwind CSS 4 · Neon Postgres · Vercel.

---

## What's inside

| Feature | Route | Notes |
|---|---|---|
| Matcher (8 questions, explained scores) | `/[lang]/match` | Audience-aware (student / parent / professional). Results are encoded in the URL → shareable on WhatsApp. |
| Degree Recognition Check | `/[lang]/recognition` | Federal (MoHESR/CAA) vs free-zone (KHDA, RAK, UAQ) explained, plus official rules for 13 countries. |
| True Cost Calculator | `/[lang]/cost-calculator` | Tuition + housing + visa + insurance + transport + living, live FX (`/api/rates`). |
| Parent Mode + Parent Report | `/[lang]/parents`, `/[lang]/parents/report?…` | One-page printable report generated from the student's matcher link. |
| Professionals | `/[lang]/professionals` | Evening / weekend / hybrid programmes. |
| Directory + filters | `/[lang]/universities` | Search, emirate, level, subject, type, mode, federal-only. |
| University profiles | `/[lang]/universities/[slug]` | Fees table, accreditation meaning, recognition widget, programmes, FAQ, lead form, sources + last-checked date. |
| Compare (up to 3) | `/[lang]/compare` | Saved in localStorage, no login. |
| Intakes & reminders | `/[lang]/deadlines` | Reminder sign-ups stored in Neon. |
| Country hubs | `/[lang]/study-from/[country]` | 12 source markets + UAE residents. |
| Emirate guides | `/[lang]/emirates/[emirate]` | Rent, transport, student areas, safety rank. |
| Subject pages | `/[lang]/subjects/[subject]` | 14 subjects. |

Languages: `en`, `ar` (RTL), `hi`, `ur` (RTL, Nastaliq), `ru`, `zh`, `fr`. Visitors to `/` are redirected by `Accept-Language` (see `src/proxy.ts`).

SEO: per-locale URLs + hreflang, canonical, `sitemap.xml` with alternates, `robots.txt`, OG images, JSON-LD (CollegeOrUniversity, Course, FAQPage, BreadcrumbList, ItemList, Organization, WebSite+SearchAction, Place).

---

## Deploy (≈ 5 minutes)

1. **Push to GitHub** (this folder is a git repo already):
   ```bash
   git remote add origin https://github.com/<you>/dalil.git
   git push -u origin main
   ```
2. **Vercel** → *Add New… → Project* → import the repo. Framework is auto-detected (Next.js). Click **Deploy**.
3. **Neon** → in the Vercel project: *Storage → Create Database → Neon (Serverless Postgres)* → connect to the project.
   This sets `DATABASE_URL` automatically. Tables are created on first lead (or run `npm run db:migrate`).
4. **Environment variables** (Vercel → Settings → Environment Variables), see `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` — your domain, e.g. `https://dalil.ae` (needed for canonical URLs & sitemap)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — digits only, e.g. `971501234567` (shows the WhatsApp buttons)
   - Optional lead routing: `HUBSPOT_PORTAL_ID` + `HUBSPOT_FORM_GUID`, and/or `RESEND_API_KEY` + `LEAD_NOTIFY_EMAIL`
5. Redeploy, add your domain under *Settings → Domains*, and submit `https://<domain>/sitemap.xml` in Google Search Console.

Leads always go to Neon (`leads` table); HubSpot and email are forwarded in parallel when configured.

## Local development

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
npm run build                # generates all ~950 static pages
```

---

## Data

University data lives in `src/data/unis/*.ts` (typed by `src/data/types.ts`). Every record carries `sources[]`, `lastChecked` and `dataQuality` (`verified` = fees published on the official site; `partial` = some fields not published).

- Institution lists: [MoHESR licensed institutions](https://www.mohesr.gov.ae/EN/Pages/licensedinstitutions.aspx), [CAA](https://caa.ae/Pages/Institutes/All.aspx), [KHDA directory](https://web.khda.gov.ae/en/education-directory/Higher-Education), ADEK, RAK DOK.
- Details (fees, programmes, intakes, housing, scholarships): each university's official website, crawled 30 Nov 2026.
- Recognition rules: `src/data/recognition.ts` — from official home-country authorities (UGC/AIU, HEC, SCU, CSCSE, NIC, ENIC-NARIC…).
- Costs & facts: `src/data/facts.ts`, `src/data/emirates.ts`, FX fallback in `src/data/countries.ts`.

Military/police/government-only academies on the MoHESR list are intentionally excluded (not open to international applicants).
Institutions with no verifiable public information (Dubai National University, "Russian University" Abu Dhabi, Fakeeh Dubai) are omitted until they publish details.

**Refreshing data:** re-crawl official sites (e.g. with Firecrawl's agent using the schema in `scripts/agent2ts.py`), then convert with
`python3 scripts/agent2ts.py <crawl.json> <overrides.json> <exportName> src/data/unis/<file>.ts`. Recommended: quarterly, and before the September and January intakes.

## Content & translations

All UI copy is in `src/i18n/dictionaries/*.ts`. `en.ts` defines the shape; every other language is type-checked against it (a missing key fails the build).

## Brand

"Desert Modern": Night `#0B1533`, Sand `#FDFAF4`, Sun `#F2683C` (single CTA colour), Palm `#0E7C72`, Gold `#E8B04A`. Readex Pro + Inter, self-hosted (`scripts/copy-fonts.mjs`). Tokens in `src/app/globals.css`.

Disclaimer: Dalil is an independent information service. Always confirm fees, accreditation and recognition with the university and the relevant authority.

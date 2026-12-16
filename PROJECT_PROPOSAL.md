# Project Proposal: Unstructured

**Client:** Sampark Foundation  
**Working name:** Unstructured *(legal name check in progress)*  
**Tagline:** Unlocking The Magic Of Learning  
**Document date:** 15 December 2026  
**Sources:** Feature requirements doc · HTML design prototype (`Unstructured (3).html`)

---

## 1. Executive summary

Unstructured is a Sampark Foundation digital publication that turns education research into plain-language, actionable insights for **Indian parents, teachers, and school leaders**.

This proposal covers building a **mobile-first, WCAG 2.2 AA** public website plus an editorial **admin CMS**, matching the approved HTML prototype’s visual system and the full feature requirements.

**Recommended stack:** Next.js (App Router) · TypeScript · Tailwind CSS · headless CMS / custom admin · Mailchimp · Chartbeat · Google auth.

---

## 2. Goals

| Goal | Success looks like |
|------|--------------------|
| Make research usable | Articles with “In Brief” and “What this means for you” by audience |
| Reach three audiences | Clear paths for Parents, Teachers, School Leaders |
| Grow returning readers | Accounts, My Library, topic follows, newsletter, notifications |
| Stay editorially light | Admin curation, moderation queue, Mailchimp handoff |
| Discoverable & fast | Clean URLs, SEO/share previews, Core Web Vitals “good” on mid-range 4G phones |

---

## 3. Brand & design system (from prototype)

| Token | Value |
|-------|--------|
| Navy | `#040F21` |
| Electric blue | `#0015FC` |
| Soft / pale blue | `#F1F2FF` / `#808AFE` |
| Headlines | Source Serif 4 |
| UI / body | Montserrat |
| Hindi support | Noto Serif Devanagari |
| Voice | Calm, authoritative journal (HBR-like rhythm) |
| Motif | Nine-block logo grid; section heads tip one block in blue |
| Layout | Masthead → sticky nav → sections that change ground (white / navy / pale blue) |
| Theme | Light + dark via `prefers-color-scheme` / theme toggle |

**Site chrome (every page):** centred logo lockup (mark + wordmark + tagline), Search (left), Get the Newsletter + Sign In (right), sticky main nav, navy footer. All labels/links editable in admin.

**Nav order:** Latest · Topics · Classroom Cases · Newsletter · Reading Lists · The Forum

---

## 4. Scope of work

### 4.1 Public site — pages

| Area | Pages / surfaces |
|------|------------------|
| Home | 7 curated/auto sections (Lead, Latest, Trending, Forum, Expert Talks, Newsletter, Topics) |
| Listings | Latest, Trending, Topics index, Topic, Subtopic, Format (Classroom Cases / Expert Talks / Explainers), Audience pages |
| Content | Article, Reading List, Expert Talk, Explainer, Classroom Case |
| Newsletter | Index + monthly issue pages |
| Community | The Forum (posts + submit form) |
| Account | Sign in / create / reset; My Library; Topic Feeds; Account settings; Email prefs; Notifications |
| Static / legal | About Us, Write for Unstructured (+ pitch form), Contact, Accessibility, Help Center, Privacy, Cookie, Terms, Copyright; Sampark / Careers links |

### 4.2 Homepage behaviour

1. **Lead stories** — editor pins up to 3; else newest 3  
2. **The Latest** — 7 newest cards + newsletter signup card (aligned heights)  
3. **Trending** — top 4 by readership in admin date range; exclude lead + Latest  
4. **From The Forum** — 3 answered posts (chat bubbles; “Read more” when truncated)  
5. **Expert Talks** — newest 3 or pinned  
6. **Newsletter** — current issue + signup  
7. **Topics** — one box per main topic  

Editors should be able to reorder/hide sections (should-have). Homepage preview before publish.

### 4.3 Articles

**Shared template:** labels → headline → standfirst → byline (author, date/updated, read time, audience) → Save / Share → lead image → **In Brief** → body → **What this means for you** → sources → author bio → topic links → Recommended For You (4 cards).

**Body embeds:** H2/H3, lists, images (+ alt/caption/credit/focus), lazy YouTube/Vimeo/uploads with captions, pull quotes, charts, tables, callouts, social embeds, galleries.

**Reading Lists:** conversational intro + checklist with progress; ticks in browser; sync to account when signed in.

**AI assist:** draft “In Brief” and “What this means for you”; **never publish without editor review**.

Every topic / format / audience / section label is a link wherever it appears.

### 4.4 The Forum

- Readers submit Question / Feedback / Suggestion; **no peer replies**  
- Nothing public until admin screens  
- Confirmation email; answer email (+ optional push)  
- Spam: invisible bot check, rate limit, flag links / abusive language  
- Adults only (no Student role)  
- Admin moderation queue + instant or daily digest emails  

### 4.5 Accounts & personalisation

- Optional account: email/password or **Continue with Google**  
- Email confirmation before save / Forum post  
- My Library, Follow topic, Topic Feeds, notification prefs, download data / delete account  
- Push: never on first visit; ask after article finish / account / header; 30-day cooldown if declined  
- **Add to Google** preferred-source button on articles  

### 4.6 Newsletter

- All signups → **Mailchimp** double opt-in  
- Admin builds issue (month, title, cover, editor’s note, ordered stories)  
- Publish creates site page; **Create in Mailchimp** drafts campaign from template  
- Track signup source, role, linked account when known  

### 4.7 Admin / CMS

| Capability | Notes |
|------------|--------|
| Content workflow | Draft → In review → Scheduled / Published → Updated; Unpublish |
| Scheduling | IST date/time |
| Preview | Shareable draft link |
| Revisions | Full history + restore |
| Concurrent edit warning | When two editors open same piece |
| Media library | Alt, caption, credit, focus point; auto resize/compress |
| Homepage curation | Pins, Forum picks, current newsletter, trending date range |
| Taxonomy | Topics, subtopics, formats, audiences — editable labels & nav |
| Site chrome | Header, nav, footer links editable |
| Forum | Moderate, answer, optional related article |
| Notifications | Compose & send to opted-in readers |
| Roles | Editors / admins as needed |

### 4.8 Search

- Instant results from 2nd character (headline, summary, body, topics, subtopics, authors)  
- Full results page with filters: topic, audience, format, date  
- Should: spelling tolerance + Hindi-word matching  

### 4.9 Analytics, SEO, performance, privacy

- **Chartbeat** preferred for trending (lifetime views); refresh ~24h; keep last list if API fails  
- Editable SEO title/description; clean URLs  
- OG/share images for WhatsApp, LinkedIn, X, Facebook + platform UTMs  
- Lead images ≥ 1200px for Discover eligibility  
- Core Web Vitals: LCP ≤ 2.5s, INP ≤ 200ms, stable CLS on mobile  
- WCAG 2.2 AA; keyboard; focus; alt required; video captions; contrast  
- Align with India’s data protection expectations (consent, export, delete)  

---

## 5. Proposed technical architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Next.js site   │────▶│  CMS / API       │────▶│  PostgreSQL     │
│  (public + SSR) │     │  (admin + APIs)  │     │  + object store │
└────────┬────────┘     └────────┬─────────┘     └─────────────────┘
         │                       │
         ├─ Mailchimp            ├─ Chartbeat
         ├─ Auth (email/Google)  ├─ Email (transactional)
         ├─ Web Push             └─ AI draft assist (editor-gated)
         └─ Search (DB / Algolia-like)
```

| Layer | Recommendation |
|-------|----------------|
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind 4 — already scaffolded in this repo |
| Design implementation | Port prototype tokens (Source Serif 4, Montserrat, navy/blue section bands) into design tokens / CSS variables |
| CMS | Custom admin in-app **or** headless (Sanity / Payload) with Unstructured-shaped schemas — decision in discovery |
| Auth | NextAuth / Auth.js (credentials + Google); email verification |
| Search | Postgres full-text (MVP) → upgrade to dedicated search if Hindi/fuzzy needs demand it |
| Media | S3-compatible storage + image pipeline (resize, compress, focal crop) |
| Newsletter | Mailchimp Marketing API |
| Analytics | Chartbeat + privacy-aware event layer |
| Hosting | Vercel (or equivalent) + managed DB; CDN for media |

---

## 6. Delivery phases

### Phase 0 — Discovery & foundations (1–2 weeks)
- Confirm brand name / domain after legal check  
- Finalise 5→6 parent-centric topic names  
- CMS vs custom admin decision  
- Content model, IA, environments, analytics & privacy checklist  

### Phase 1 — MVP public + publish (6–8 weeks)
- Global chrome (header, sticky nav, footer, search shell)  
- Homepage (all 7 sections; basic curation)  
- Article template + listing pages (Latest, Topics, Topic, Subtopic, Formats)  
- Admin: write/edit/publish, media, topics, homepage pins  
- Responsive + baseline a11y  

### Phase 2 — Engagement (4–5 weeks)
- Auth (email + Google), My Library, Follow topic  
- Search (instant + filtered results page)  
- Newsletter pages + Mailchimp signup & issue builder  
- Reading Lists progress behaviour  

### Phase 3 — Community & growth (3–4 weeks)
- The Forum (submit, moderate, answer, emails)  
- Notifications (permission UX + admin send)  
- Trending via Chartbeat  
- Add to Google button  
- Account data export / delete  

### Phase 4 — Polish & launch (2–3 weeks)
- SEO/share/Discover, CWV pass on mid-range devices  
- WCAG 2.2 AA audit & fixes  
- Hindi search / spelling (should)  
- Homepage section reorder/hide (should)  
- Soft launch → go-live  

**Indicative total:** ~16–22 weeks depending on CMS choice, content readiness, and third-party access (Mailchimp, Chartbeat, Google).

---

## 7. Team shape (indicative)

| Role | Focus |
|------|--------|
| Product / PM | Scope, priorities, content ops readiness |
| Design | Prototype → production system, a11y, motion |
| Frontend | Next.js public site, performance |
| Backend / CMS | Content model, admin, APIs, integrations |
| QA | Functional, a11y, mobile 4G, SEO checks |
| Client editorial | Sample content, topic rename, moderation SLAs |

---

## 8. Assumptions & open items

| Item | Status |
|------|--------|
| Legal clearance for “Unstructured” + final domain | Open |
| Sixth topic + parent-centric renames | Open |
| Chartbeat contract / API access | Assumed available for trending |
| Mailchimp account + brand email template | Assumed provided |
| AI provider for summary drafts | To select; human gate required |
| Exact CMS product | Decision in Phase 0 |
| Hindi/fuzzy search depth | Should-have; may ship post-MVP |

---

## 9. Out of scope (unless added later)

- Reader-to-reader replies or social networking  
- Student accounts  
- Native mobile apps (PWA / web push only)  
- Full multilingual site (Hindi matching in search ≠ full Hindi UI)  
- Classroom / LMS tools beyond published content  

---

## 10. Acceptance criteria (launch bar)

1. Prototype layout and brand system reflected on home + article + Forum + auth modal  
2. Editors can publish articles and curate homepage without engineering  
3. Newsletter signup dual-opts into Mailchimp; issues exist as site pages  
4. Forum posts never public before moderation  
5. Accounts unlock Library + follows; unsigned readers can still read everything  
6. WCAG 2.2 AA critical issues cleared; Lighthouse / CWV “good” on mobile  
7. Footer legal pages live; cookie/privacy behaviours as policy describes  

---

## 11. Next steps

1. Review and approve this proposal (scope & phasing)  
2. Confirm name, domain, topic taxonomy  
3. Choose CMS approach in a short tech spike  
4. Kick off Phase 0 with design handoff from the HTML prototype into the Next.js repo  

---

*Prepared for Sampark Foundation · Unstructured initiative*

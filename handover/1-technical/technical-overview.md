# PMAFI Website — Technical Overview

**For:** the developer who maintains this site next.
**Live site:** https://www.pmafi.org

This is the orientation document. It tells you how to run the site, how it is
put together, and which parts look arbitrary but are load-bearing. It does not
repeat detail that is already written down — where something is covered better
elsewhere in the repository, this points at it.

Read in this order:

1. This file.
2. `AGENTS.md` in the repository root — the long-form record of **why** the code
   is shaped the way it is. Roughly 400 lines, and the single most useful file
   here. Every rule in it was written after something went wrong.
3. `STATUS.md` — what works, what is waiting on PMAFI, current configuration,
   and known issues carried deliberately.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 — config lives in `src/app/globals.css`, **not** `tailwind.config.js` |
| UI | shadcn/ui + Base UI |
| Animation | Framer Motion 12 |
| Hosting | Vercel |
| Data | Google Sheets, read server-side through a service account |
| Forms | Google Forms (the membership form's responses sheet **is** the roster) |
| Email | Resend — not configured; see below |

Next.js 16 differs from earlier versions in ways your memory of the framework
will get wrong. The repository ships its own copy of the relevant docs at
`node_modules/next/dist/docs/` — read the page for the API you are touching
rather than trusting recall. `AGENTS.md` opens with this warning for the same
reason.

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill in what you need — see below
npm run dev                  # http://localhost:3000
```

**A fresh clone runs with an empty `.env.local`.** Every sheet-backed feature
falls back to content shipped in the code when its variables are missing, so
nothing crashes; what you set decides which features read live data. That is
deliberate, and it means you can get the site on screen before you have any
credentials at all.

```bash
npm run build     # production build — run before every push
npm test          # 341 tests across 26 files, ~1.3s
npm run lint
```

The tests are fast and they are the real safety net. Several of them exist
specifically to pin decisions that are easy to undo by accident — that a wrong
PMA class year answers `ambiguous` rather than `none`, that no FAQ answer
claims the ID photo is unstored or that gifts are tax-deductible, that an
unconfigured environment still mints an ID from a name. If one of those fails,
you have reverted a decision rather than broken a feature. Read the comment at
the top of the test before you change it.

## Deployment

Vercel, via GitHub integration. **Every push to `main` deploys to production.**
There is no staging branch and no approval step.

```bash
npm run build    # verify locally first — this is the whole safety procedure
git push
```

`next.config.ts` holds two redirects that matter: `/board` → `/about#board`
(308, because the old route was indexed and externally linked), and
`pmafi.vercel.app` → `www.pmafi.org` (the auto-generated Vercel alias answers
200 with the full site and otherwise competes as duplicate content).

## How the content system works

PMAFI staff edit the site without a developer. Three Google spreadsheets back
it, read server-side only:

| Spreadsheet | Drives |
|---|---|
| Membership form responses | The member roster — status checks and digital IDs |
| Website Content | Copy, contact details, FAQ answers, fund updates, news, gallery, chairs |
| (same file as the roster) | The verified donations log |

The browser never receives any of these. The membership lookup is a **server
action** (`src/app/membership/actions.ts`) precisely so the roster stays on the
server; the full list of several thousand members must never reach a client
bundle. This is the constraint that most shapes the code, and
`src/lib/members.ts` exists to enforce it.

The service account is **`spreadsheets.readonly`, and must stay so.** Three
separate features — roster corrections, contact-detail updates, donation
reporting — are implemented as links to Google Forms rather than as writes,
for that one reason. A web-facing credential that can edit the membership roll
is a far larger risk than the inconvenience of a form. Do not "improve" any of
them into a direct write.

A content change appears on the site within about a minute.

## Conventions that are load-bearing

These look like style preferences. They are not; each one is a decision with a
failure behind it, recorded at length in `AGENTS.md`.

- **Every dark page hero is `src/components/ui/PageHero.tsx`.** Do not hand-roll
  another. This markup was copy-pasted across seven pages and had drifted into a
  dozen blob sizes and two padding scales before it was extracted. The home
  page's `sections/Hero.tsx` is deliberately separate — it is a full-viewport
  hero, not a page header.
- **Section vertical rhythm is three steps: `py-16`, `py-20`, `py-24`.** Nothing
  else — do not invent a `py-28`. The one exception is navbar clearance, which
  is not rhythm: the navbar is `fixed` and transparent, so nothing in the layout
  reserves space for it, and a hero's top padding is the only thing keeping
  content out from under it. Anything that makes the bar taller must be
  re-checked against both heroes on a **short** viewport.
- **Brand gold has two tokens.** `text-gold` (`#C8A951`) for dark backgrounds;
  `text-gold-ink` (`#8A6A22`) for small text on light ones. The vivid gold fails
  WCAG AA on white. The gold button's hover shade is `#8A6A22` and **must not go
  lighter** — it was `#A07830` in all 18 places it appeared, putting white text
  at 4.02:1, an AA failure Lighthouse never reported because it does not
  evaluate hover states. Every public page scores 100 on Lighthouse
  accessibility; treat that as a floor rather than a proof.
- **Fund names have one canonical list, `src/lib/funds.ts`.** Two separate
  sheets have the fund typed in by hand and the giving lookup joins on the
  string, so both parsers read through `canonicalFund()`.
  "Facilities & Modernization" is a *programme area*, not a fund — adding it
  back would advertise an offer PMAFI has never made.
- **Analytics renders nothing until consent is granted.** `Analytics.tsx`
  returns `null`, so a refusal leaves no script tag, no `window.gtag`, and no
  request to Google. Google's own consent mode is **not** an acceptable
  substitute — it still fetches a third-party script. This is also what makes
  `track()` safe without a consent check of its own: there is no `gtag` to call,
  so a caller cannot track someone by forgetting to check.
- **The two membership lookups stay separate functions.** The status check
  returns a standing with the email blanked and the class year withheld; the ID
  path must return class and joining year because the card prints them. Merging
  them would produce one function whose disclosures depend on a caller-supplied
  mode — exactly the shape in which the status check quietly acquires the ID
  path's leaks.

## Things that are deliberately missing

Do not "fix" these without talking to PMAFI first. Each is a decision.

- **No `/privacy` page.** Writing one means making retention and data-subject
  commitments on PMAFI's behalf that PMAFI has not made. The cookie notice
  therefore states what is actually set instead of linking to a policy. This is
  on the blocked list in `STATUS.md`, not an oversight.
- **No page claims tax-deductibility.** BIR donee status is *being updated*,
  which is not the same as held. `/donate` says "coming soon" and the FAQ defers
  to the donor's own accountant. A test guards this.
- **`MEMBER SINCE` is not printed on the ID card** — that slot shows `ISSUED`
  plus the generation date for everybody. There is no joining-year question on
  the application form, so the value was derived from the row's timestamp, which
  on a manually added row is whatever staff typed. `memberSince` is still
  derived, returned and tested, so this is a one-line restore once the roster
  has a joining year that means something. Do not restore it by pointing it back
  at the timestamp.
- **`RESEND_API_KEY` is unset**, so the emailed giving-summary control is hidden
  rather than offered and failing. Without the key every submission errors, and
  a donor reads that as the gift having been lost.

## The known identity gap

The membership gate confirms an address or a name is **on** the roster. It does
not confirm the visitor owns it. A digital ID card can therefore be minted by
anyone who can read a member's name — and names are public, in alumni lists,
reunion programmes and this site's own `/about#board` page.

This is known, was settled with PMAFI on 2026-09-19, and is accepted rather than
overlooked: most of the roster cannot say which address the Foundation holds for
them, and about half of it was typed in by staff, so leading with the email
locked out exactly the members least able to guess it. The mitigation is that
the card has always been stamped `as of <date>`, which makes it a dated
assertion rather than a standing credential.

Three guards predate that decision, were no part of it, and **must not be
relaxed alongside it**: an ambiguous name gets a class-year follow-up and never
a list of candidates; the action never returns an email; and both name paths are
rate-limited per client address.

Closing the gap properly needs real sign-in. It is scoped as Phase 3, Module A.

## Where to look

| Need | File |
|---|---|
| Why the code is like this | `AGENTS.md` |
| What works / what is blocked | `STATUS.md` |
| Routes and project structure | `README.md` |
| Every environment variable, and what breaks when it is unset | `.env.example` |
| Membership lookup | `src/lib/members.ts`, `src/app/membership/actions.ts` |
| Giving lookup | `src/lib/donations.ts` |
| Staff-editable content | `src/lib/content.ts`, `faq.ts`, `news.ts`, `fund-updates.ts` |
| Google Sheets reader | `src/lib/sheets.ts` |
| Apps Script generators | `references/apps-script/` |

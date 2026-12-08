# PMAFI — Official Website

The official website of the **Philippine Military Academy Foundation, Inc.** — a non-stock, non-profit foundation supporting PMA in developing officers of integrity, competence, and character.

Live site: **https://www.pmafi.org**

---

## Pages

| Page | Route | Description |
|---|---|---|
| Home | `/` | Hero, foundation pillars, programs overview, Chairman's message, news, CTA |
| About | `/about` | PMAFI story, mission, vision, core values, and the Board of Trustees |
| Programs | `/programs` | Four strategic program areas with detail |
| Membership | `/membership` | Apply online + private status check by email **or name** |
| Digital Member ID | `/membership/id` | Gated card generator — verified members only |
| Donate | `/donate` | Ways to give, payment channels, how-to steps |
| Fund Updates | `/donate/impact` | What each fund has accomplished |
| My Donations | `/donate/status` | Private giving lookup (email + reference) |
| Contact | `/contact` | Contact details, expectations, FAQ |

The Board of Trustees is a **section of `/about`** (`#board`), not its own page.
`/board` 308-redirects there — the old route was indexed, so it redirects rather
than 404s.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui + Base UI |
| Animations | Framer Motion 12 |
| Hosting | Vercel (free tier) |
| Membership data | Google Sheets API (server-side only) |
| Membership form | Google Forms (its responses sheet **is** the roster) |
| Transactional email | Resend (donor giving summaries) |

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (Navbar, Footer, FloatingChat)
│   ├── page.tsx                # Home page
│   ├── about/page.tsx          # Includes the Board of Trustees (#board)
│   ├── contact/page.tsx
│   ├── programs/page.tsx
│   ├── donate/
│   │   ├── page.tsx
│   │   ├── impact/page.tsx     # Fund updates feed
│   │   └── status/             # Giving lookup + emailed summary
│   ├── membership/
│   │   ├── page.tsx            # Membership page
│   │   ├── MembershipCheck.tsx # Status check — by email or name
│   │   ├── DuesPayment.tsx     # Dues + account details (content sheet)
│   │   ├── actions.ts          # Server actions: two, deliberately
│   │   └── id/                 # Digital member ID, gated by IdGate
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── Navbar.tsx  Footer.tsx  FloatingChat.tsx  LogoMark.tsx
│   ├── StructuredData.tsx  Analytics.tsx
│   ├── sections/               # One folder per page, one file per section
│   │   ├── Hero.tsx  Stats.tsx  Services.tsx  News.tsx  …
│   │   └── about/  contact/  donate/
│   └── ui/                     # shadcn/ui primitives + PageHero
└── lib/
    ├── sheets.ts               # Shared Google Sheets reader (service account)
    ├── members.ts              # Membership lookup (server-only)
    ├── donations.ts            # Giving lookup (server-only)
    ├── content.ts  faq.ts  news.ts  fund-updates.ts
    ├── sheet-date.ts  sheet-image.ts   # Shared sheet-cell parsers
    ├── rate-limit.ts  giving-email.ts  site.ts
    └── utils.ts
```

---

## Environment Variables

Required in `.env.local` (and in Vercel → Settings → Environment Variables for production):

Everything is optional to get the site running — each feature falls back to
built-in content when its variables are missing, so `npm run dev` works on a
fresh clone. What you set decides which features read live data.

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=       # Required by every sheet-backed feature
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY= # Full PEM block; literal \n escapes are fine

MEMBERS_SHEET_ID=                   # The membership FORM'S RESPONSES spreadsheet
CONTENT_SHEET_ID=                   # Staff-editable copy, FAQ, fund updates
NEWS_SHEET_ID=                      # Home page news
DONATIONS_SHEET_ID=                 # Giving log (falls back to MEMBERS_SHEET_ID)
RESEND_API_KEY=                     # Emailed donor giving summaries

# Optional — defaults to "Membership Applications!A1:Z". Starts at row 1: the header
# row is what the column mapping reads.
MEMBERS_SHEET_RANGE=
```

`.env.example` documents all ten with what breaks when each is unset. See
`references/guides/membership-env-setup.md` for credential setup.

---

## Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Fill in MEMBERS_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY

# Start the dev server
npm run dev
```

The site is available at `http://localhost:3000`.

---

## Deployment

The site is deployed on **Vercel** via Git integration — every push to `main` triggers a production deployment automatically.

To deploy manually:
```bash
npm run build   # verify the build passes locally first
# then push to main, or use the Vercel dashboard
```

---

## Membership System

**Pay first, apply with the receipt attached, then an admin verifies it.**

1. Applicant reads the dues and account details on `/membership` and pays
2. They submit the [Google Form application](https://docs.google.com/forms/d/e/1FAIpQLScCtlvJRRyJoIFpyBfn8co6qVLDd1GnfV4x6m4dJeYvtE8GBQ/viewform) with their proof of payment attached
3. The row appears immediately in the form's responses sheet with a blank
   `Status`, which the site reads as **Pending** — nothing needs to run
4. An admin checks the receipt, confirms the category, and sets `Status` to
   **Active**. The site reflects it within 60 seconds

### The responses sheet is the roster

There is no separate members sheet and no auto-add script. Staff add one column
of their own, `Status`, and the form supplies the rest.

- **Columns are located by header text, never by position.** A responses
  sheet's layout belongs to the form, so adding a question shifts everything
  after it. Headers matched: `name`, `email`, `category`, `pma class`,
  `status`, `timestamp`.
- **Blank `Status` means Pending, not Lapsed.** Every row exists because
  somebody applied; telling them their membership lapsed would be wrong.
- **Re-submissions collapse to one member, best standing wins** — re-applying
  can never demote someone already Active.
- Only the mapped columns are read. Phone numbers, addresses and receipt links
  stay in the sheet.

Statuses: `Active` · *blank* or `Pending Verification` → Pending · anything
else → `Lapsed` (fail-safe — it never grants standing).

### Two lookups, deliberately separate

`/membership` accepts an **email or a name**. `/membership/id`, which mints a
card bearing the Foundation's seal, **also accepts a name** — PMAFI settled this
on 2026-09-19, because most of the roster cannot say which address the
Foundation holds for them and about half of it was typed in by staff, so leading
with the email locked out exactly the members least able to guess it. The
accepted cost is that names are public, so the card is forgeable by anyone who
can read one; the mitigation is that it has always been stamped `as of <date>`,
making it a dated assertion rather than a standing credential.

They remain **separate server actions**, and that is load-bearing: the status
check blanks the email and withholds the class year, while the ID path must
return class and joining year because the card prints them. One function with a
caller-supplied mode is exactly how the status check would quietly acquire the
ID path's disclosures. Both name paths are rate-limited per client address and
answer `ambiguous` rather than guessing — and an ambiguous name gets a
class-year follow-up, never a list of candidates.

See `references/guides/membership-setup-todo.md` for setup and the admin runbook.

---

## Donations

**Give → report it → PMAFI verifies → look it up.** Nothing is automated; each
handover is a person, and the docs say so where it matters.

1. Donor reads the dues and account details on `/donate` and sends the gift
2. They report it on the **donation form** — name, email, amount, date, fund.
   No file upload, so **no Google account is needed**: a donor is often a
   one-time visitor, and a sign-in wall costs gifts outright
3. Staff match the report against the bank or GCash statement
4. Staff add a row to the **`Donations`** tab and mint a reference with
   **PMAFI → Generate reference**, then email the acknowledgment
   (`references/emails/donation-acknowledgment-email.md`)
5. The donor looks it up at `/donate/status` with their **email + reference**

### Two donation tabs, one private spreadsheet

| Tab | What it holds | Read by the site? |
|---|---|---|
| `Donation Reports` | What donors *said* they sent. Unverified. The working queue | No |
| `Donations` | What PMAFI *verified*. One row per gift, with a reference | **Yes** |

### Why a reference, and why random

Membership reveals a standing; giving reveals amounts, dates and designations.
An email alone is guessable, so the lookup needs both. The code must be **random**
— a running number can be counted through by anyone who knows an address — which
is why the sheet mints it rather than trusting anyone to remember. Codes omit
`I`, `L`, `O`, `0`, `1`, because they get read aloud over the phone.

Once email + reference match one row, the donor sees **every** gift under that
address, plus recent updates for the funds they gave to.

Every failed lookup returns one identical message — distinguishing "no such
reference" from "wrong email" would turn the page into a way to test whether an
address has ever donated.

### Also on `/donate`

**Give Directly** — for gifts needing a conversation rather than a transfer
form: establishing a chair or endowment, giving in kind, cheques, a class
giving together. Works today; it needs no payment details.

Fund names have one canonical list (`src/lib/funds.ts`): Professorial Chair
Fund, Endowment Fund, General Fund. The name is typed into two sheets by hand
and the site joins on it, so both are read through `canonicalFund()`.

The emailed-summary lookup is **hidden** until `RESEND_API_KEY` is set — without
it every submission errors, and a donor reads that as the gift having been lost.

---

## Pending Items (awaiting PMAFI)

Still outstanding:

| # | Item | Where it's used |
|---|---|---|
| 1 | Official phone number | Contact page |
| 2 | Instagram page URL (if any) | Footer |
| 3 | BIR donee institution confirmation — **no page may claim tax-deductibility until it lands** | Donate page |
| 4 | Chairman's and President's actual messages — both currently fabricated placeholders | Home page |
| 5 | Real news / upcoming events | Home page |
| 6 | Office address — Fort del Pilar or the PMA Alumni Center? | Footer |
| 7 | Finance-team contact (`finance.*`) — falls back to the general inbox, so a major-gift enquiry currently lands there | Donate page |
| 8 | Board credential review and confirmation | `/about#board` |

Resolved since this list was written:

| Item | Outcome |
|---|---|
| Membership dues | **₱3,000 one-time lifetime, all categories** (2026-08-17) |
| Bank transfer details | Metrobank, `PMA Foundation Inc or PMAFI`, `0223002800705` |
| GCash | Maribel Galano, `09173270229` |
| Official email address | `PMAFI_PMA@yahoo.com` |
| Facebook page URL | Confirmed 2026-12-08 — footer icon is live |
| Official logo/seal | In use site-wide |
| Board member photos | Supplied across three client photo drops |
| ~~Who issues invoices~~ | Obsolete — the flow no longer invoices |

Because bank and GCash details are now held, `hasPaymentDetails()` returns true
and both `/donate` and `/membership` print the figures. **Copy that still tells
a visitor to email for bank details is stale, not cautious.**

---

## Status

**`STATUS.md`** is the source of truth for what works, what is waiting on
content from PMAFI, and the current configuration.

## References

Internal working documents are in the `references/` folder:

| File | Contents |
|---|---|
| `membership-setup-todo.md` | Full membership feature setup checklist |
| `donations-sheet-setup.md` | Donations log setup + staff guide |
| `donation-acknowledgment-email.md` | What to send a donor once their gift is logged |
| `member-and-donor-guide-deck.md` | Slide-by-slide source for a "how to join / how to give" deck |
| `information-request-email.md` | What is still needed from PMAFI, split by Finance / Admin / Membership |
| `membership-env-setup.md` | Step-by-step Google Sheets API credential setup |
| `membership-application-form.md` | Google Form structure and field mapping |
| `followup-email-pending-items.md` | Email draft with pending items list for PMAFI |
| `client-questions-email.md` | Questions sent to client coordinator |
| `board_member_details.md` | Board member details reference |
| `brochure.md` | PMAFI brochure content (source for membership categories, programs) |
| `pmaaai-reference.md` | PMAAAI website reference notes |
| `website-features-and-proposal.md` | Phase 1 feature scope |
| `phase2-enhancements-proposal.md` | Phase 2 add-ons proposal |

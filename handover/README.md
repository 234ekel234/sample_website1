# PMAFI Website — Handover Package

**To:** Philippine Military Academy Foundation, Inc.
**Live site:** https://www.pmafi.org

Everything the Foundation needs to run, maintain, staff and own its website.

---

## Start here, depending on who you are

**An officer or trustee, wanting to know what PMAFI now controls**
→ `1-technical/accounts-and-ownership.md`. It is the only document that really
matters at the Foundation level: it lists every account the site depends on,
who holds each one today, and what has to happen for PMAFI to control it.
Everything else can wait.

**Staff who will keep the site up to date**
→ `3-staff/`. One guide per job. You will not need a developer, and you cannot
break the website from a spreadsheet.

**A developer taking this on**
→ `1-technical/technical-overview.md`, then
`1-technical/why-the-code-is-like-this.md`. The second is long and is worth the
time — every rule in it was written after something went wrong.

**Anyone producing material for members**
→ `4-handouts/`. Written to be handed out or emailed as they are.

---

## What is in the package

### 1 — Technical

| File | What it is |
|---|---|
| `accounts-and-ownership.md` | Every account, who holds it, and how to transfer it. **Read first** |
| `technical-overview.md` | How the site is built and run, and which conventions are load-bearing |
| `why-the-code-is-like-this.md` | The long-form record of every design decision and the failure behind it |
| `current-status.md` | What works, what is waiting on PMAFI, current configuration, known issues |
| `repository-readme.md` | Routes, project structure, environment variables |

### 2 — Setup

One-time setup, for a developer: the Google service account and environment
variables, the membership Form, the content spreadsheet, the donations log, and
the Apps Script sources. Also `env-example.txt` (every variable, no values) and
`git-exclude.txt`.

### 3 — Staff guides

| File | For |
|---|---|
| `membership-staff-guide.md` | Processing applications, verifying payments, keeping the roster |
| `content-staff-guide.md` | Editing site copy, contact details, FAQ, news, fund updates, gallery |
| `donations-staff-guide.md` | Recording verified gifts and issuing reference codes |
| `donation-acknowledgment-email.md` | What to send a donor once their gift is logged |

The content and donations guides each open with a developer setup section —
**staff want Part 2.**

### 4 — Member handouts

`how-to-join-pmafi.md` · `how-to-check-your-membership.md` ·
`how-to-get-your-digital-id.md` · `how-to-give-and-look-it-up.md` ·
`member-and-donor-guide-deck.md` (slide-by-slide source for a presentation)

### 5 — Source code

The complete repository with its full history, as a git bundle, plus a
no-history snapshot. Restore instructions are in that folder.

---

## What is deliberately not here

**No credentials.** No passwords, no API keys, no service-account private key.
The service-account key grants read access to the entire membership roll, and a
key that has travelled in an email attachment has to be treated as compromised
from then on. Credentials are handed over directly and then rotated — see
`1-technical/accounts-and-ownership.md`.

**No membership data.** No roster, and not the 2025 annual report, whose later
pages carry the full membership roll — several thousand names with class years.
Keeping that list off the internet is the single largest design constraint on
this website; shipping it in a zip would undo the whole effort.

**No client photographs at source resolution.** PMAFI's three photo drops stay
in the Foundation's own Drive. The published, cropped versions are in the source
code under `public/`.

**No commercial documents.** The Service Agreement, the proposals and the
engagement notes are between the Foundation and the developer. They are not part
of this deliverable and are held separately.

---

## Four things the Foundation should decide

Each is PMAFI's call, not the developer's, and each is expanded on in
`1-technical/accounts-and-ownership.md`.

1. **Who owns the domain and the hosting.** The highest priority by some
   distance. Whoever controls `pmafi.org` controls the website, regardless of
   who holds anything else.
2. **Who may edit content, and who may see the roster.** These are separate
   accesses today and should stay separate — a content editor does not need the
   member list.
3. **Who verifies payments and records gifts.** Nothing in either flow is
   automated, by design. If nobody does it, an applicant waits and a donor's
   gift never appears on the site.
4. **Whether to publish a privacy notice.** The membership form collects
   personal information, and PMAFI is the Personal Information Controller under
   the Data Privacy Act of 2012. The site does not invent one, because the
   wording and the retention period are the Foundation's to set. This is why
   there is no `/privacy` page.

## Still outstanding from PMAFI

Small, and none of it blocks the site. Full list in
`1-technical/current-status.md`.

Official phone number · an Instagram account, if there is one · BIR donee
institution confirmation (**until it lands, no page may say gifts are
tax-deductible**) · the Chairman's and President's real messages, both currently
placeholders · real news items · whether the official address is Fort del Pilar
or the PMA Alumni Center · a finance-team contact for major gifts.

---

## Rebuilding this package

```bash
./handover/build-package.sh
```

The staff and setup guides are collected from `references/` at build time rather
than copied into this folder, so there is only ever one copy of each to keep
current. The script refuses to complete if a credential, a private key or client
data has reached the output.

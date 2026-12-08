# Setup Guides

One-time setup, for a developer. If the site is already running — and it is —
you need these only to rebuild a piece of it, to move it to new accounts, or to
understand how a piece was wired up.

Do **`accounts-and-ownership.md`** in section 1 first. It decides whose accounts
all of this ends up in, and doing these steps before that decision means doing
some of them twice.

## The guides

| Guide | What it sets up |
|---|---|
| `membership-env-setup.md` | The Google service account and every environment variable. **Start here** — nothing else works without it |
| `membership-application-form.md` | The membership Google Form, question by question, and how its columns map to what the site reads |
| `content-sheet-setup.md` | The Website Content spreadsheet — every tab, every key. Part 1 is setup; Part 2 is the staff guide |
| `donations-sheet-setup.md` | The donations log and the reference-code generator. Part 1 is setup; Part 2 is the staff guide |
| `env-example.txt` | A copy of `.env.example` — every variable, with what breaks when each is unset. No values |
| `git-exclude.txt` | A copy of `.git/info/exclude` — see the warning below |
| `apps-script/` | The Apps Script sources that generate the Forms and the sheet tooling |

## Three things to know before you start

**1. Everything is optional for getting the site running.** Each sheet-backed
feature falls back to content shipped in the code when its variables are
missing, so `npm run dev` works on a fresh clone with an empty `.env.local`.
What you configure decides which features read live data. Set up the service
account and `MEMBERS_SHEET_ID` first; everything else can follow.

**2. The Apps Script files are creators, not editors.** Re-running one **mints a
brand-new Form with a new link** and strands every existing response on the old
one. So a question added to a generator *after* the live Form was built has to
be added to the live Form **by hand**. Read a generator to understand what a
Form contains; do not run it against a Form that is already collecting
responses.

**3. `.git/info/exclude` does not travel with a clone, and it is doing real
work.** It is what keeps the 2025 annual report — which contains the full
membership roll, several thousand names with class years — out of a **public**
repository, along with the client photo drops and the commercial documents. The
annual report was nearly committed twice.

A fresh clone has none of that protection. `git-exclude.txt` in this folder is a
copy; put its contents into `.git/info/exclude` in any new clone **before** you
run a broad `git add`.

## Not in this package

**No credentials.** No passwords, no API keys, no service-account private key,
no `.env.local`. The service-account key grants read access to the entire
membership roll, and a key that has travelled by email has to be treated as
compromised from then on. See section 1.

**No client data.** The annual report, the photo drops and the membership roll
are not here, for the reason above.

# Accounts, Credentials and Ownership Transfer

**Read this before anything else in the technical section.** The code is the
easy part of a handover. The accounts are what actually determine whether PMAFI
controls its own website, and several of them currently sit under the
developer's personal logins.

---

## No credentials are in this package

This package contains **no passwords, no API keys and no private keys**, by
design. The service-account private key in particular grants read access to the
membership roll — several thousand members' names, addresses and PMA classes —
and a key that has travelled in a zip attachment through email has to be
treated as compromised from then on.

Credentials are transferred separately and directly:

- **Preferred:** PMAFI creates its own and the developer never holds them. For
  everything below that is a Google asset, this is possible today.
- **Otherwise:** handed over in person or by phone, and then **rotated** so the
  value the developer held stops working.

If any credential does reach you inside a file, treat it as public and rotate it.

`.env.local` is excluded from this package and from version control for this
reason. `.env.example` is included — it documents every variable and what breaks
when each is unset, with no values.

---

## What exists, and who holds it today

Fill in the right-hand column before handover; the developer knows these, PMAFI
does not.

| Asset | What it does | Held by | Account / identifier |
|---|---|---|---|
| **Domain `pmafi.org`** | The web address itself | | registrar: ____________ |
| **Vercel project** | Hosting, builds, deployments | developer's Vercel account | project: ____________ |
| **GitHub repository** | Source code and its history | developer's personal account (`234ekel234`) | `sample_website1` — **public** |
| **`pmafi.web@gmail.com`** | Owns the Forms, the spreadsheets and the Apps Script | | Google account |
| **Google Cloud project** | Hosts the service account | | project: ____________ |
| **Service account** | Read-only key the site uses to read the sheets | Vercel env vars + developer's `.env.local` | `GOOGLE_SERVICE_ACCOUNT_EMAIL` |
| **Google Analytics** | Visitor measurement | | `NEXT_PUBLIC_GA_ID` |
| **Resend** | Emailed giving summaries — **not configured** | nobody | — |

### The two email addresses are not interchangeable

This trips up everyone, so it is worth stating plainly:

- **`PMAFI_PMA@yahoo.com`** is PMAFI's official published address. It is what
  the site displays and where visitors are told to write.
- **`pmafi.web@gmail.com`** is the Google account that **owns** the Forms, the
  spreadsheets and the Apps Script. A Yahoo address cannot own a Google Form,
  which is the only reason it exists.

Never substitute one for the other in bulk. Every "sign in as…" instruction in
the guides means the Gmail account.

---

## Transfer checklist

### 1. Domain

Highest priority. Whoever controls the domain controls the website, regardless
of who holds anything else on this list.

- [ ] Confirm which registrar holds `pmafi.org` and who pays for it
- [ ] Transfer the registrant to a PMAFI account, or at minimum add a PMAFI
      officer as a contact with login access
- [ ] Record the renewal date somewhere the Foundation will see it — an expired
      domain takes the site down completely and is not always recoverable
      quickly

### 2. The Google account

- [ ] Hand over `pmafi.web@gmail.com` and change the password
- [ ] Set recovery details to a PMAFI-controlled phone and address
- [ ] Confirm PMAFI can open all three spreadsheets and every Form
- [ ] Decide who on staff gets access, and to which sheet

**Access to the content spreadsheet is separate from access to the roster.** A
content editor does not need to see the member list, and should not. This
separation already exists — preserve it when assigning access.

### 3. Vercel

Two routes, and the choice is PMAFI's:

**(a) PMAFI takes over hosting.** Create a Vercel account under a PMAFI address,
then transfer the project to it. The environment variables must be re-entered —
they do not travel with a transfer. `STATUS.md` lists exactly which are set and
for which environments.

**(b) The developer keeps hosting it.** Simpler, and nothing breaks. But the
site then depends on an account PMAFI does not control, which is a real
continuity risk rather than a theoretical one. If this is the choice, write down
who to contact and what happens if they are unreachable.

Note on plan: the project runs on Vercel's **Hobby** plan, whose terms are
**non-commercial use only**. That was a deliberate, cost-driven decision rather
than an oversight. A non-profit foundation's site is arguably within the spirit
of it, but PMAFI should make that call knowingly, and the Pro upgrade is the
clean answer if it wants one.

- [ ] Decide (a) or (b) and record the decision
- [ ] If (a): transfer project, re-enter environment variables, verify a
      deployment, confirm the custom domain still resolves
- [ ] Delete the retired `DEMO_ID_BY_NAME` variable from the Preview
      environment — it is no longer read by any code, and a variable that looks
      like a switch but is wired to nothing is worse than no variable
      (`vercel env rm DEMO_ID_BY_NAME preview`)

### 4. GitHub

The repository is **public** and lives under the developer's personal account.

- [ ] Transfer it to a PMAFI-owned account or organisation, or have PMAFI fork
      it and re-point the Vercel integration
- [ ] Decide whether it stays public

**Two things to know before deciding.** First, the repository being public is
why so much care went into keeping material *out* of it — the membership roll,
the annual report, the client photo drops are all excluded for exactly that
reason, and those exclusions are listed in `.git/info/exclude`, which **does not
travel with a clone**. A new clone therefore loses its protections. The
exclusion file is reproduced in this package for that reason.

Second, `PROPOSAL.md` — a commercial document carrying fees — was committed
early on and later removed from tracking. It remains in the repository's
**history**, and the repository is public. That is a pre-existing condition, not
something introduced by this handover, but it is PMAFI's to know about. If it
matters, the options are to make the repository private or to rewrite history;
the latter invalidates every existing clone and commit reference.

### 5. Service account

- [ ] Decide whether PMAFI's Google Cloud project issues a new key or inherits
      the existing one
- [ ] If inherited: **rotate the key** after handover, update it in Vercel, and
      verify a membership lookup still works on the live site
- [ ] Confirm the key remains `spreadsheets.readonly`

`references/guides/membership-env-setup.md` in this package walks through
creating one from scratch, which is the cleaner path.

### 6. Analytics

- [ ] Transfer the Google Analytics property, or create a PMAFI one and update
      `NEXT_PUBLIC_GA_ID`

Note that `NEXT_PUBLIC_GA_ID` also switches on the cookie notice: unset means no
tracker and therefore nothing to ask about. If PMAFI drops analytics entirely,
the notice correctly disappears with it.

---

## After the transfer — verify, do not assume

Transfers fail quietly. Check all five:

1. `https://www.pmafi.org` loads, and `pmafi.org` redirects to it
2. A membership status check on `/membership` returns a real result (not "we
   couldn't check your membership right now" — that is the signature of missing
   or broken sheet credentials)
3. An edit to the content spreadsheet appears on the site within a couple of
   minutes
4. The membership Form still writes to the responses sheet that the site reads
5. A deployment can be triggered and completes

If step 2 fails after a key rotation, the usual cause is the private key's
newline escaping when pasted into Vercel. `.env.example` covers the format.

---

## Standing risks PMAFI should own knowingly

- **The identity gap.** The site confirms a name or address is *on* the roster,
  not that the visitor owns it. Covered in `technical-overview.md`; settled with
  PMAFI on 2026-09-19; closing it needs real sign-in.
- **No privacy notice.** The membership form collects personal information, and
  under the Service Agreement PMAFI is the Personal Information Controller for
  the purposes of the Data Privacy Act of 2012. The wording and the retention
  period are PMAFI's to set, which is why the site does not invent them.
- **Test rows in live data.** `Membership Applications` contains four original
  test records mixed in among genuine applications. They read as Active
  members, and one will greet a visitor by name if the address is guessed. They
  must be picked out individually — clearing the tab would destroy real
  applications. See "Before launch" in `STATUS.md`.
- **One person verifies payments.** Nothing in the membership or donation flow
  is automated by design. If nobody does step 4 of the donations runbook, a
  donor who gave on Monday sees nothing on the site, indefinitely.

# Membership — Staff Guide

**For:** whoever at PMAFI processes membership applications.
**You need:** access to the membership spreadsheet, signed in as
`pmafi.web@gmail.com`.

You do not need a developer for anything in this guide, and you cannot break
the website by working in the spreadsheet. The one thing to avoid is deleting
rows — see the warnings at the end.

---

## How membership works

**Pay first, apply with the receipt attached, then verify.**

1. The applicant reads the fee and account details on **www.pmafi.org/membership**
   and pays. The fee is **₱3,000, one-time, for life**, the same for every
   category.
2. They submit the online application form with their proof of payment.
3. Their row appears in the spreadsheet **the moment they submit**, with a blank
   `Status`. The website reads a blank status as *"your payment is being
   verified"*, so the applicant can already look themselves up and see that
   they have arrived. **Nothing needs to be run.**
4. **You** check the receipt and set `Status` to `Active`. The website shows the
   change within about a minute.

Step 4 is the only manual step in the whole system, and it is deliberately a
person rather than a script — somebody has to actually look at a receipt.
Until it is done the applicant waits, so it is worth doing in regular batches.

---

## The runbook — verifying a payment

**Open the membership spreadsheet.** Each application is one row. The receipt
is a link in that row, and the uploaded file lands in Drive under the
`pmafi.web@gmail.com` account.

**1. Check which queue the applicant is in.** The receipt upload is optional, so
look at the column *"How are you sending your receipt?"*:

| Their answer | What to do |
|---|---|
| *Attached above* | Verify it and clear the row — nothing to chase |
| *I will email it to PMAFI_PMA@yahoo.com* | Check that inbox; chase if it has not arrived in a few days |
| *I need help — please contact me* | Reach out directly. They have probably paid over a counter and hold a paper slip |

The upload is not required on purpose: by the time an applicant reaches that
page they have **already paid**, so refusing their application over a file they
may not be able to scan would leave PMAFI holding their money with no record
they ever applied. An email exchange is a much cheaper failure than a silent
one.

**2. Match and check.** The email address is what links the application to the
member. Confirm the amount matches the ₱3,000 fee, and that the date and the
payer's name are legible.

**3. Confirm the category.** *"Not sure — please advise"* and anything
unrecognised is read as **Affiliate**, the broadest tier. If the applicant
belongs elsewhere, correct the category column.

Categories describe **who a member is** — alumni, faculty and staff, versus
outside individuals and organisations — not how much they paid. The fee is the
same for all three.

**4. Set `Status` to `Active`.** That is what "verified" means. There is no
separate *Verified* status, because nothing would behave differently. The
website reflects it within about a minute.

**5. If something is wrong** — the payment is short, missing or unreadable, or
the receipt has not arrived — **leave the row alone** and contact the applicant.
Do not set `Active`. The row stays in the "being verified" state, which remains
accurate and loses nothing; the applicant goes on seeing *"your payment is being
verified"* until it is resolved.

### What each status shows the member

| `Status` column | What the member sees |
|---|---|
| `Active` | Green — active member in good standing |
| *blank* | Blue — payment being verified |
| `Pending Verification` / `Pending Payment` / `Pending` | Blue — the same |
| `Lapsed`, or anything unrecognised | Amber — lapsed, please get in touch |

Two things worth understanding about this table:

- **Blank means Pending, not Lapsed.** This is the one rule that works
  backwards from a hand-kept list, and it is deliberate: a row exists only
  because somebody applied, so telling a brand-new applicant their membership
  had expired would be wrong.
- **Anything you type that is not recognised fails safe to Lapsed.** A typo
  never grants somebody standing they do not have. It may wrongly show a real
  member as lapsed, so spell `Active` correctly — but it will not hand out
  membership by accident.

---

## The two tabs

| Tab | What it holds |
|---|---|
| `Membership Applications` | Everyone who applied through the online form. The form writes these rows itself |
| `Manual Members` | The membership roll PMAFI supplied, and anybody staff add by hand |

The website reads **both** and treats them as one roster.

### Add members by hand ONLY on the `Manual Members` tab

This matters more than it looks. A Google Form writes each new response to the
row after the last one **it** wrote — a position it keeps track of itself, which
is not necessarily the bottom of the sheet. A row you type into the
`Membership Applications` tab sits in space the form still considers free, and
gets **overwritten, silently, one per submission.**

So: hand-typed rows go on `Manual Members`. Always.

### When the same person is on both tabs

The website merges them into one member, and **the `Manual Members` tab wins** —
the roll is the Foundation's own record, so the standing PMAFI set there beats
the standing on an application.

Two consequences:

- Re-applying through the form can **never** demote somebody who is already
  Active. Within either tab, the best standing wins.
- A `Lapsed` on `Manual Members` *can* pull down an `Active` from the form. That
  is intended — if PMAFI has marked somebody lapsed on its own roll, that is the
  answer — but it means a mistaken `Lapsed` on the manual tab is the one edit
  that can take an active member's standing away. Worth a second look before
  typing it.

People are matched up by email address, or by name together with PMA class. A
different class means a different person, so **fill the class column in where
you can** — it is what keeps two members with the same name apart.

---

## Members who need something changed

**Members cannot edit their own details, and that is the point** — the card and
the status check are only worth anything because they come from PMAFI's records
rather than from whatever a visitor typed.

So the website asks instead:

- **A name recorded wrongly** → the member uses the correction request form
  linked from the digital ID page. It reaches staff for review.
- **A current email or mobile number** → the ID page invites the member to send
  them through a form, which lands on a `Contact Updates` tab.

Both are **requests**, not changes. Nothing a member submits edits the roster —
the website has read-only access to the spreadsheet by design, so every
correction passes a human first. Work through those tabs periodically and apply
what checks out.

Note that the website never reads the phone or email *columns* of the roster for
display, so contact details you collect are for PMAFI's own correspondence.
Nothing on the site publishes them.

---

## Things to be careful about

- **Do not delete a row.** Deleting a response deletes the member.
- **Do not delete or reorder the columns the form created.** You can add your
  own columns freely, and you can add a question to the form — the website finds
  columns by their **heading text**, not their position, so inserting a question
  does not break anything.
- **Do not rename the tabs.** `Membership Applications` and `Manual Members` are
  the names the website looks for. Renaming one makes the site report a service
  error rather than wrongly telling every member they are not registered — but
  it is still broken until it is renamed back.
- **Do not remove the service account's access.** If the spreadsheet stops being
  shared with it, every lookup fails.
- **Four test records are still in the live data.** They were created during
  development, read as Active members, and one will greet a visitor by name if
  the address is guessed. They are mixed in among genuine applications and must
  be picked out **individually** — do not clear the tab, which would destroy
  real applications.

---

## What the website never does

Worth knowing, because members ask:

- The member list is **never published** and never reaches a visitor's browser.
  Looking yourself up tells you nothing about anybody else.
- The status check shows a **standing only**. It does not reveal a member's
  email address or their PMA class.
- A failed lookup gives one single message. It never confirms or denies that an
  address is on the roster.

#!/usr/bin/env bash
#
# Assemble the PMAFI handover package into handover/dist/.
#
# WHY A SCRIPT. The staff and setup guides already exist as working documents in
# references/. Copying them into handover/ by hand would create a second copy of
# each that silently drifts from the first — the exact failure this project has
# already had with hand-copied page heroes. So the canonical document stays
# where it is, and this script collects it at build time. Re-run it whenever a
# source guide changes.
#
# WHAT IT REFUSES TO INCLUDE. Credentials (.env.local, any key), the 2025 annual
# report (it carries the full membership roll and this repo is public), the
# client photo drops, and the commercial documents. The checks at the bottom
# fail the build rather than warn, because a package that ships a private key is
# worse than no package.

set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"
DIST="$ROOT/handover/dist"

echo "==> Assembling into handover/dist"
rm -rf "$DIST"
mkdir -p "$DIST"/{1-technical,2-setup/apps-script,3-staff,4-handouts,5-source-code}

# --- 1. Documents written for this package ------------------------------------
cp handover/README.md                            "$DIST/README.md"
cp handover/1-technical/*.md                     "$DIST/1-technical/"
cp handover/2-setup/README.md                    "$DIST/2-setup/"
cp handover/3-staff/*.md                         "$DIST/3-staff/"
cp handover/4-handouts/*.md                      "$DIST/4-handouts/"

# --- 2. Canonical technical docs from the repository root ---------------------
cp README.md    "$DIST/1-technical/repository-readme.md"
cp AGENTS.md    "$DIST/1-technical/why-the-code-is-like-this.md"
cp STATUS.md    "$DIST/1-technical/current-status.md"

# --- 3. Setup guides, collected from references/guides ------------------------
cp references/guides/membership-env-setup.md         "$DIST/2-setup/"
cp references/guides/membership-application-form.md  "$DIST/2-setup/"
cp references/guides/content-sheet-setup.md          "$DIST/2-setup/"
cp references/guides/donations-sheet-setup.md        "$DIST/2-setup/"
cp references/apps-script/*.gs                       "$DIST/2-setup/apps-script/"

# .env.example and .git/info/exclude ship as .txt so that neither is mistaken
# for a live config file, and so the exclude list survives a fresh clone.
cp .env.example         "$DIST/2-setup/env-example.txt"
cp .git/info/exclude    "$DIST/2-setup/git-exclude.txt"

# --- 4. Staff guides ----------------------------------------------------------
# Content and donations already split cleanly into "Part 1 — setup" and
# "Part 2 — staff guide", so they serve both sections and are referenced from
# 2-setup rather than copied twice.
cp references/guides/content-sheet-setup.md    "$DIST/3-staff/content-staff-guide.md"
cp references/guides/donations-sheet-setup.md  "$DIST/3-staff/donations-staff-guide.md"
cp references/emails/donation-acknowledgment-email.md "$DIST/3-staff/"

# --- 5. Member-facing handouts ------------------------------------------------
cp references/guides/how-to-check-your-membership.md "$DIST/4-handouts/"
cp references/guides/member-and-donor-guide-deck.md  "$DIST/4-handouts/"

# --- 6. Source code, with its full history ------------------------------------
echo "==> Bundling git history"
git bundle create "$DIST/5-source-code/pmafi-website.bundle" --all
git bundle verify "$DIST/5-source-code/pmafi-website.bundle"

# A working snapshot too, for anyone who just wants to read the code without
# touching git. git archive honours .gitignore, so no credentials and no client
# data can ride along.
git archive --format=zip --output="$DIST/5-source-code/pmafi-website-source.zip" HEAD

cat > "$DIST/5-source-code/README.md" <<'EOF'
# Source Code

Two copies of the same thing, for two different needs.

## `pmafi-website.bundle` — the full repository, with history

Every commit, every branch, every tag. This is the real handover: it carries the
reasoning behind the code, not just the code.

```bash
git clone pmafi-website.bundle pmafi-website
cd pmafi-website
git log --oneline | wc -l    # should print the full commit count
```

Then point it at a new remote:

```bash
git remote set-url origin <the new repository URL>
git push -u origin main
```

**Do this first in the new clone.** `.git/info/exclude` does **not** travel with
a bundle or a clone, and it is what keeps the membership roll, the annual report
and the client photo drops out of what is a *public* repository. Copy
`2-setup/git-exclude.txt` into `.git/info/exclude` before running any broad
`git add`.

## `pmafi-website-source.zip` — a snapshot, no history

The current state of the code, no git. Useful for reading or archiving. Produced
with `git archive`, so it honours `.gitignore` — it contains no credentials and
no client data.

## To run either

```bash
npm install
cp .env.example .env.local   # fill in what you need
npm run dev                  # http://localhost:3000
npm test                     # 341 tests, ~1.3s
```

A fresh clone runs with an empty `.env.local` — every sheet-backed feature falls
back to content shipped in the code. See `1-technical/technical-overview.md`.

## What is not here

**No credentials.** `.env.local` is excluded from version control and from this
package. The service-account private key grants read access to the whole
membership roll; it is transferred directly and then rotated. See
`1-technical/accounts-and-ownership.md`.

**One thing that *is* in the history, and should be known:** `PROPOSAL.md`, a
commercial document carrying fees, was committed early and later removed from
tracking. It remains in the history, and the GitHub repository is public. That
is a pre-existing condition rather than something introduced here, but it is
PMAFI's to know about. Making the repository private, or rewriting history,
are the two options; the second invalidates every existing clone.
EOF

# --- 7. Refuse to ship anything that should not leave ------------------------
echo "==> Checking the package"

fail() { echo "BUILD FAILED: $1" >&2; exit 1; }

# No credential files, by name.
find "$DIST" -name '.env.local' -o -name '*.pem' -o -name '*credentials*.json' \
  | grep -q . && fail "a credential file reached the package"

# No client data that must stay out of circulation.
find "$DIST" -iname '*ANNUAL REPORT*' -o -iname '*.zip' -not -name 'pmafi-website-source.zip' \
  | grep -q . && fail "client data reached the package"

# No private key MATERIAL inside any file. The service-account key is the one
# secret whose exposure would matter most, so this greps content, not filenames.
#
# It looks for a long base64 run rather than for the "BEGIN PRIVATE KEY" marker
# alone. The setup guide legitimately prints the PEM envelope to show the
# expected format, with "MIIEv..." standing in for the body — matching the
# marker flagged that guide and failed the build. A real PKCS#8 body is many
# hundreds of base64 characters, and no placeholder comes close, so a run of 64+
# is the thing worth refusing. `check_key_material` below is run against
# .env.local as a self-test, so this cannot quietly stop detecting anything.
KEY_BODY='[A-Za-z0-9+/]{64,}={0,2}'

check_key_material() {
  grep -rlIE "(BEGIN (RSA )?PRIVATE KEY).*${KEY_BODY}|^${KEY_BODY}$" "$1" 2>/dev/null
}

# Self-test: the real .env.local must be detected. If it is not, the check has
# been broken by an edit and is no longer protecting anything — so refuse rather
# than pass a package on the strength of a test that does not work.
if [ -f "$ROOT/.env.local" ]; then
  if ! check_key_material "$ROOT/.env.local" | grep -q .; then
    fail "the private-key check no longer detects a real key — fix it before shipping"
  fi
fi

if check_key_material "$DIST" | grep -q .; then
  fail "private key material is present in: $(check_key_material "$DIST" | tr '\n' ' ')"
fi

# The commercial documents are between developer and PMAFI, not part of this
# deliverable, and BUILD-STATUS.md must never circulate.
for f in BUILD-STATUS.md PROPOSAL.md PROPOSAL-v2.md AGREEMENT.md; do
  find "$DIST" -name "$f" | grep -q . && fail "$f reached the package"
done

echo
echo "Package ready: handover/dist"
du -sh "$DIST"
find "$DIST" -type f | sort | sed "s|$DIST|  .|"

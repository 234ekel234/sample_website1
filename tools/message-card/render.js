/**
 * Render index.html to a Facebook-ready PNG.
 *
 *   npm run render
 *
 * Output is 1080x1350 (4:5 portrait) captured at deviceScaleFactor 2, so the
 * file is 2160x2700. Facebook re-compresses whatever it is given; starting at
 * 2x is what keeps the small type legible afterwards.
 *
 * THE FIT RULE. The body starts at 24px and steps down by 0.5px until the
 * sheet fits 1350px, never below 21px. If it still does not fit at 21px the
 * message is split across two sheets rather than shrunk further — past about
 * 21px the type stops reading as a formal statement and starts reading as fine
 * print, which is the opposite of the point.
 */

const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");

const PAGE_W = 1080;
// 1854 keeps the whole message on ONE sheet at the full 24px body. Measured:
// at 1350 (4:5) it only fits by dropping to 17px, which reads as fine print
// and undoes the point of a formal statement. Facebook accepts the taller
// ratio; the in-feed preview crops to about 4:5, so the masthead and opening
// paragraphs show and the rest arrives on tap. Set this back to 1350 to
// return to the two-sheet pair.
const PAGE_H = 1854;
const SCALE = 2;

const SIZE_MAX = 24;
const SIZE_MIN = 21;
const SIZE_STEP = 0.5;

const DIR = __dirname;
const OUT = path.join(DIR, "output");

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // A missing logo is a warning, not a failure: the sheet still renders with a
  // neutral placeholder so the layout can be reviewed.
  const logoRel = readConfigLogo();
  const logoOk = fs.existsSync(path.join(DIR, logoRel));
  if (!logoOk) {
    console.warn(
      `⚠  Logo not found at ${logoRel} — rendering a grey circle placeholder.\n` +
      `   Drop the file in and re-run to fix it.`
    );
  }

  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: PAGE_W, height: PAGE_H },
    deviceScaleFactor: SCALE,
  });

  // CACHE-BUSTED ON PURPOSE. Chromium served a cached copy of index.html
  // between runs, so an edit to the measuring code appeared to have no effect
  // and the script went on reporting the old numbers — the worst kind of
  // failure in a tool whose whole job is to re-render after a change.
  await page.goto("file://" + path.join(DIR, "index.html") + "?t=" + Date.now());
  // The stylesheet defaults to 1350px; hand it the real canvas height before
  // anything is measured.
  await page.evaluate((h) => {
    document.documentElement.style.setProperty("--page-h", h + "px");
  }, PAGE_H);
  // Webfonts are font-display: block and local, but the render must not start
  // before they are actually swapped in or the measurement is done against a
  // fallback face and every size comes out wrong.
  await page.evaluate(() => document.fonts.ready);

  const total = await page.evaluate(() => window.CONFIG.BODY.length);
  const all = [...Array(total).keys()];

  // --- Attempt one sheet -----------------------------------------------------
  const single = await fitSize(page, {
    paragraphs: all, header: true, signature: true, pageMark: "", logoOk,
  });

  if (single.fits) {
    await shoot(page, path.join(OUT, "christmas-message.png"));
    // Two-sheet renders from an earlier run would be the wrong files to
    // upload, and nothing else would say so.
    for (const stale of ["christmas-message-1.png", "christmas-message-2.png"]) {
      const f = path.join(OUT, stale);
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    await browser.close();
    report({ pages: 1, size: single.size, height: single.height });
    return;
  }

  // --- Two sheets ------------------------------------------------------------
  // Find the largest first page that fits, then confirm the remainder fits too.
  console.log(
    `Body does not fit one sheet at the ${SIZE_MIN}px floor ` +
    `(needs ${single.height}px of ${PAGE_H}px). Splitting across two.`
  );

  // SIZE FIRST, THEN FILL PAGE ONE. Two earlier metrics were both wrong, and
  // the renders showed it:
  //
  //   • "largest page one, any size" shrank the type to its 21px floor just to
  //     move one more paragraph across, and left page two two-thirds empty.
  //   • "most balanced pair" kept 24px but sat both sheets at ~77% full, so
  //     each ended with a band of dead paper that reads as unfinished.
  //
  // A real two-page letter fills the first sheet and lets the second carry
  // whatever is left plus the signature — a short closing page is what readers
  // expect, an evenly half-empty pair is not. So the outer loop is the body
  // size, largest first, and within a size the split that puts the MOST on
  // page one wins, provided the remainder still fits page two.
  let split = null;
  for (let size = SIZE_MAX; size >= SIZE_MIN - 1e-9; size -= SIZE_STEP) {
    let found = null;
    for (let n = 1; n < total; n++) {
      const h1 = await heightAt(page, {
        paragraphs: all.slice(0, n), header: true, signature: false,
        pageMark: "Page 1 of 2", logoOk,
      }, size);
      if (h1 > PAGE_H) break; // page one only grows from here

      const h2 = await heightAt(page, {
        paragraphs: all.slice(n), header: false, signature: true,
        pageMark: "Page 2 of 2", logoOk,
      }, size);
      if (h2 > PAGE_H) continue; // tail still too long; move one more across

      found = { n, h1, h2 }; // keep going — a later n fills page one further
    }
    if (found) {
      split = { size, ...found };
      break;
    }
  }

  if (!split) {
    await browser.close();
    throw new Error(
      "Could not fit the message across two sheets at the minimum size. " +
      "Shorten the text, or raise PAGE_H."
    );
  }

  await heightAt(page, {
    paragraphs: all.slice(0, split.n), header: true, signature: false,
    pageMark: "Page 1 of 2", logoOk,
  }, split.size);
  await shoot(page, path.join(OUT, "christmas-message-1.png"));

  await heightAt(page, {
    paragraphs: all.slice(split.n), header: false, signature: true,
    pageMark: "Page 2 of 2", logoOk, anchorSignature: true,
  }, split.size);
  await shoot(page, path.join(OUT, "christmas-message-2.png"));

  // A stale single-page render from an earlier run would be the wrong file to
  // upload, and nothing else would say so.
  const stale = path.join(OUT, "christmas-message.png");
  if (fs.existsSync(stale)) fs.unlinkSync(stale);

  await browser.close();
  report({ pages: 2, size: split.size, splitAfter: split.n, total, h1: split.h1, h2: split.h2 });
}

/**
 * Build the sheet, then step the body size down until it fits.
 * Returns the chosen size and whether it ever fit.
 */
async function fitSize(page, opts, from = SIZE_MAX, to = SIZE_MIN) {
  await page.evaluate((o) => window.buildPage(o), opts);
  let height = 0;
  for (let size = from; size >= to - 1e-9; size -= SIZE_STEP) {
    height = await page.evaluate((s) => window.measure(s), size);
    if (height <= PAGE_H) return { fits: true, size, height };
  }
  return { fits: false, size: to, height };
}

/** Build one sheet at an exact body size and return its natural height. */
async function heightAt(page, opts, size) {
  await page.evaluate((o) => window.buildPage(o), opts);
  return page.evaluate((s) => window.measure(s), size);
}

async function shoot(page, file) {
  // Clip to the sheet: the element may be shorter than the viewport, and a
  // full-page shot would then include blank canvas below it.
  await page.locator("#page").screenshot({ path: file });
  const { width, height } = require("node:fs").statSync(file) && pngSize(file);
  console.log(`✓ ${path.relative(DIR, file)}  ${width}x${height}`);
}

/** Read a PNG's pixel dimensions from its IHDR, so the log states the truth. */
function pngSize(file) {
  const b = fs.readFileSync(file).subarray(0, 33);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

/** Pull LOGO out of index.html without executing it. */
function readConfigLogo() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const m = html.match(/LOGO:\s*"([^"]+)"/);
  return m ? m[1] : "assets/logo.png";
}

function report(r) {
  console.log("");
  if (r.pages === 1) {
    console.log(`Fitted on ONE sheet at ${r.size}px body (${r.height}px of ${PAGE_H}px used).`);
  } else {
    console.log(
      `Split across TWO sheets at ${r.size}px body — ` +
      `paragraphs 1-${r.splitAfter} on page 1, ${r.splitAfter + 1}-${r.total} on page 2.`
    );
    console.log(`Sheet fill: page 1 ${r.h1}px, page 2 ${r.h2}px of ${PAGE_H}px.`);
  }
  console.log(`Output: ${path.relative(process.cwd(), OUT)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

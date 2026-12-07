// One photo-sheet reader, shared by every "photographs chosen in a sheet" tab.
//
// WHY THIS IS SHARED RATHER THAN COPIED. `/donate/impact`'s gallery and
// `/gallery` want the same four columns and the same five rules — Drive link or
// file name, caption required, Published ticked, newest first, undated last —
// and the second one was about to be a copy of the first. That is exactly how
// src/lib/sheet-date.ts came to exist: it "lived twice, byte for byte,
// including both of the traps", and each trap had to be found and fixed twice.
// A tab name and a log label are the only real differences, so they are
// arguments.
//
// THE FOLDER IS READ, BUT IT DOES NOT PUBLISH. Dropping a photograph into Drive
// puts nothing on the site: it appears only once a row names it, captions it,
// and ticks Published. That review step is load-bearing rather than
// bureaucratic. The 2026-09-21 client drop was vetted frame by frame and seven
// of its photographs showed a cheque with a legible amount, the donor company's
// name beside that amount, and a ~24-digit account string — the pairing
// /donate/status demands a reference code to withhold. A watched folder would
// have put every one of them one drag-and-drop from the web.
//
// THE CAPTION IS REQUIRED because it becomes the alt text. A file name is no
// description at all for a screen-reader user, and every public page here
// scores 100 on Lighthouse accessibility.
//
// NO FALLBACK CONTENT, for the same reason fund updates have none: inventing a
// record of something that did not happen is far worse than showing nothing. An
// empty sheet renders no section at all.
//
// Sheet layout — row 1 = headers, data from row 2:
//   A: Photo (a file name from the folder, or a Drive link)   B: Caption
//   C: Date   D: Published (Yes/No)

import { readRange } from "@/lib/sheets";
import { toDisplayImageUrl } from "@/lib/sheet-image";
import { normalizeSheetDate, byNewestDate } from "@/lib/sheet-date";
import { imageUrlForName } from "@/lib/drive";

export interface SheetPhoto {
  /**
   * Loadable image URL — a Drive link rewritten, or a path shipped with the
   * site. Empty while a `fileName` is still waiting to be resolved.
   */
  image: string;
  /** A name typed into the sheet, to be looked up in the photos folder. */
  fileName: string;
  /** Also the alt text, which is why a row without one is not published. */
  caption: string;
  /** ISO yyyy-mm-dd when parseable, else the raw cell text. May be "". */
  date: string;
}

/**
 * A row's image cell, before the file name is resolved.
 *
 * Column A takes EITHER a file name from the photos folder ("handover.jpg") or
 * a full Drive share link, and the difference is decided here rather than by
 * asking staff to know which they pasted. A name is the ordinary case; the link
 * stays supported because it needs no folder, no extra sharing and no Drive
 * API, and is the escape hatch when a photograph lives somewhere else.
 */
function classifyImageCell(raw: string): { url: string; name: string } {
  const cell = raw.trim();
  if (!cell) return { url: "", name: "" };

  // A site path or anything URL-shaped goes through the existing allowlist.
  const looksLikeUrl = cell.startsWith("/") || /^https?:\/\//i.test(cell);
  if (looksLikeUrl) return { url: toDisplayImageUrl(cell), name: "" };

  return { url: "", name: cell };
}

/**
 * Parse sheet rows into photos. Exported for testing.
 *
 * `label` only names the tab in the server warning, so whoever is asked "why
 * isn't my photo showing?" is told which sheet to look at.
 *
 * File names are left UNRESOLVED here — `image` holds "" and `fileName` the
 * typed name — because resolving one means asking Drive, and a parser that
 * cannot be called without a network is a parser that cannot be tested. See
 * resolvePhotos.
 */
export function parsePhotoRows(rows: unknown[][], label: string): SheetPhoto[] {
  const photos: SheetPhoto[] = [];

  for (const [i, row] of rows.entries()) {
    const { url: image, name: fileName } = classifyImageCell(String(row[0] ?? ""));
    const caption = String(row[1] ?? "").trim();
    const published = String(row[3] ?? "").trim().toLowerCase();
    const isPublished = published === "yes" || published === "true";

    if (!isPublished) continue;

    // SAY SO when a published row cannot render, the way fund updates do. Staff
    // who name a photo, write a caption, tick Published and see nothing appear
    // have no way to tell whether the sheet is wired up at all.
    if ((!image && !fileName) || !caption) {
      console.warn(
        `[${label}] Row ${i + 2} is marked Published but has no ` +
          `${!caption ? "Caption (column B), which is also the alt text" : "usable Photo (column A) — a file name from the photos folder, a Drive share link, or a path on this site"} ` +
          "— not shown."
      );
      continue;
    }

    photos.push({
      image,
      fileName,
      caption,
      date: normalizeSheetDate(String(row[2] ?? "")),
    });
  }

  // Newest first; an undated photo sorts to the bottom rather than jumping the
  // queue on a string comparison.
  return photos.sort(byNewestDate);
}

/**
 * Turn the file names into URLs, dropping any that cannot be found.
 *
 * A name that resolves to nothing is dropped rather than rendered as a broken
 * frame: the caption would sit under a grey box, which looks like the site is
 * failing rather than like a photograph is missing. imageUrlForName has already
 * said which name and why in the server log.
 */
export async function resolvePhotos(photos: SheetPhoto[]): Promise<SheetPhoto[]> {
  const resolved = await Promise.all(
    photos.map(async (photo) => {
      if (photo.image || !photo.fileName) return photo;
      return { ...photo, image: await imageUrlForName(photo.fileName) };
    })
  );
  return resolved.filter((photo) => photo.image !== "");
}

/**
 * Published photographs from one tab, newest first.
 *
 * Returns an empty array when the sheet is missing, unreachable or empty — the
 * caller then renders nothing at all rather than an empty frame.
 */
export async function getPhotoSheet(
  range: string,
  label: string
): Promise<SheetPhoto[]> {
  const sheetId = process.env.CONTENT_SHEET_ID;
  if (!sheetId) return [];

  try {
    const rows = await readRange(sheetId, range, { revalidate: 60 });
    return resolvePhotos(parsePhotoRows(rows, label));
  } catch {
    // Missing tab or unreachable sheet — show nothing, not an error.
    return [];
  }
}

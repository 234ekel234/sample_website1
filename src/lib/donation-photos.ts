// Photographs of giving — the gallery on /donate/impact.
//
// The reader itself lives in src/lib/photo-sheet.ts, shared with /gallery; this
// module is the tab it reads and the name it logs under. See that file for why
// a Drive folder is storage rather than a publishing queue, and why the caption
// is required.
//
// This tab is narrower than the `Gallery` one on purpose: it is specifically
// gifts arriving, and almost every candidate is a presentation cheque. The
// Published tick is doing the most work here of anywhere on the site.

import {
  getPhotoSheet,
  parsePhotoRows,
  resolvePhotos,
  type SheetPhoto,
} from "@/lib/photo-sheet";

/** @deprecated name kept for existing callers; this is a SheetPhoto. */
export type DonationPhoto = SheetPhoto;

const PHOTOS_RANGE = "Donation Photos!A2:D";
const LABEL = "donation-photos";

/** Parse rows from the `Donation Photos` tab. Exported for testing. */
export function parseDonationPhotos(rows: unknown[][]): DonationPhoto[] {
  return parsePhotoRows(rows, LABEL);
}

/** Resolve typed file names against the Drive photos folder. */
export function resolveDonationPhotos(
  photos: DonationPhoto[]
): Promise<DonationPhoto[]> {
  return resolvePhotos(photos);
}

/** Published donation photographs, newest first. Empty when unconfigured. */
export function getDonationPhotos(): Promise<DonationPhoto[]> {
  return getPhotoSheet(PHOTOS_RANGE, LABEL);
}

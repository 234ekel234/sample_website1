// The photographs on /gallery.
//
// The reader lives in src/lib/photo-sheet.ts, shared with /donate/impact; this
// module is the tab it reads and the name it logs under.
//
// SEVERAL FRAMES OF ONE OCCASION ARE ALLOWED HERE, and that is the one rule
// this page does not share with the rest of the site. `AtWork.tsx` on the home
// page admits each occasion once — nine cards standing in for the whole of the
// Foundation's work, where four angles of a single courtesy call would crowd
// out three other events. A gallery is the page where the extra angles belong:
// the Board's November 2025 annual visit alone has six frames worth showing,
// and the brief here is to show the visit rather than to represent it.
//
// It does NOT follow that everything is publishable. The one-frame rule was
// only ever about repetition; every other rule from AGENTS.md still binds, and
// they are the ones that keep material out:
//   - no legible cheque amount, account number or MICR line, ever — redaction
//     happens at source resolution, before the export crop, or the frame does
//     not run;
//   - no caption names the people in a photograph;
//   - a date only when it is legible INSIDE the frame, because EXIF is stripped
//     from every file PMAFI sends.

import { getPhotoSheet, type SheetPhoto } from "@/lib/photo-sheet";

export type GalleryPhoto = SheetPhoto;

const GALLERY_RANGE = "Gallery!A2:D";
const LABEL = "gallery";

/** Published gallery photographs, newest first. Empty when unconfigured. */
export function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  return getPhotoSheet(GALLERY_RANGE, LABEL);
}

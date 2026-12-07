import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Camera, ImageOff } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import { getGalleryPhotos } from "@/lib/gallery-photos";
import { formatSheetDate } from "@/lib/sheet-date";

export const metadata: Metadata = {
  title: "Gallery | PMAFI",
  description:
    "Photographs of the Philippine Military Academy Foundation at work — the Corps of Cadets, the Board's visits to Fort del Pilar, and the equipment and programmes the Foundation funds.",
};

/**
 * Every photograph PMAFI has chosen to publish, in one place.
 *
 * A SERVER COMPONENT and a plain grid. There is no lightbox, no filter and no
 * masonry: the content is a flat list of captioned photographs, sorted by the
 * sheet, and every one of those features would ship JavaScript to re-implement
 * something the browser and `next/image` already do. If PMAFI later wants a
 * full-size view, the honest version is a link to the image, not a modal.
 *
 * WHY NOT `AtWork.tsx`. The home page band is a nine-card summary with its
 * frames typed into the file, one per occasion, chosen to stand for the whole
 * of the Foundation's work. This page is sheet-driven, unbounded, and admits
 * several frames of one occasion — see gallery-photos.ts. They answer different
 * questions and deliberately do not share a component; what they do share is
 * that no caption on either names the people in frame.
 */
export default async function GalleryPage() {
  const photos = await getGalleryPhotos();

  return (
    <main>
      <PageHero
        eyebrow="Gallery"
        eyebrowIcon={<Camera size={13} />}
        title={
          <>
            The Foundation <span className="text-gold-shimmer">in Pictures</span>
          </>
        }
        lede="The Corps the Foundation serves, the Academy it supports, and the people who make both possible."
      />

      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          {photos.length === 0 ? (
            /* Honest empty state, matching /donate/impact: say the page is
               waiting on photographs rather than drawing placeholder frames.
               Nothing here invents an occasion that did not happen. */
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B2A4A]/10 text-[#1B2A4A]">
                <ImageOff size={22} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1B2A4A]">
                Photographs are on their way
              </h2>
              <p className="mx-auto mt-3 max-w-md text-slate-500">
                As the Foundation publishes photographs of its work at the
                Academy, they will appear here.
              </p>
              <Link
                href="/programs"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-ink transition-colors hover:text-[#1B2A4A]"
              >
                See what the Foundation funds
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map(({ image, caption, date }) => (
                <li key={image}>
                  {/* The card is the <figure>, as in AtWork.tsx — a
                      <figcaption> is only valid as a child of one, and the <li>
                      exists to make the grid a list. */}
                  <figure className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {/* 3:2 matches what the source files already are, so the
                        frame crops nothing — the same reasoning as AtWork.tsx.
                        A taller card would throw away a band of every
                        photograph to gain height nothing needs. */}
                    <div className="relative aspect-[3/2] w-full bg-slate-100">
                      <Image
                        src={image}
                        // The caption IS the alt text — see photo-sheet.ts,
                        // where a published row without one is refused for
                        // this reason.
                        alt={caption}
                        fill
                        className="object-cover object-center"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                      />
                    </div>
                    <figcaption className="px-5 py-4">
                      <p className="text-sm leading-relaxed text-slate-600">
                        {caption}
                      </p>
                      {/* The date sits on its own line so cards line up whether
                          or not a given frame can be dated, and an absent date
                          reads as absent rather than as a sentence stopping
                          early. Most frames carry none: EXIF is stripped from
                          every file PMAFI sends, so a date is only used when it
                          is legible inside the photograph itself.

                          slate-500 is the floor for muted text on white — 400
                          fails AA, and these pages hold Lighthouse at 100. */}
                      {date && (
                        <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
                          {formatSheetDate(date)}
                        </p>
                      )}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

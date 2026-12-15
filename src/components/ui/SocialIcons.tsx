/**
 * The social glyphs, in one place.
 *
 * These lived inside Footer.tsx while the footer was the only thing that drew
 * them. The contact page now shows the same links, and copying the path data
 * into a second file is how two copies of one mark start to drift — the same
 * failure that produced a dozen hero variants before PageHero was extracted.
 * A brand glyph is worse than a layout in that respect: a half-remembered
 * Facebook "f" is still recognisably wrong, and nobody re-checks it.
 *
 * `currentColor` throughout, so a caller sets the colour with a text class and
 * hover states work without the icon knowing anything about them. `size` is a
 * number rather than a class because both are SVG attributes, not CSS.
 */

export function FacebookIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.07C22 6.51 17.52 2 12 2S2 6.51 2 12.07c0 4.99 3.66 9.13 8.44 9.93v-7.03H7.9v-2.9h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.9h-2.34V22c4.78-.8 8.43-4.94 8.43-9.93z" />
    </svg>
  );
}

export function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

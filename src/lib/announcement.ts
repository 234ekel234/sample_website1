/**
 * The announcement strip's shared primitives.
 *
 * WHY THIS IS ITS OWN MODULE AND NOT PART OF AnnouncementBar.tsx. That file is
 * `"use client"`, and everything it exports becomes a client reference — so
 * calling `announceScript()` from the server layout failed outright with
 * "Attempted to call announceScript() from the server but announceScript is on
 * the client". The pre-paint script has to be BUILT on the server (it is
 * inlined into the HTML <head>) while the key it reads has to be known to the
 * client that writes it, so the pair belongs in a module neither side owns.
 *
 * Nothing here touches the DOM or the sheet, so both sides can import it.
 */

/** Where a dismissal is recorded. The value stored is the announcement's id. */
export const DISMISS_KEY = "pmafi:announcement-dismissed";

/** Set on <html> before paint when the strip should be visible. */
export const ANNOUNCE_ATTR = "data-announce";

/**
 * Identify an announcement by its text.
 *
 * FNV-1a over the trimmed text, base36. Not a security boundary — it is a key
 * for "has this visitor already dismissed THIS message", so the only properties
 * needed are that different wording gives a different token and the same
 * wording gives the same one on every render. It is computed on the server and
 * inlined into the page, so it must not depend on anything a browser has that
 * Node does not.
 *
 * Whitespace is collapsed before hashing, so re-indenting a cell or leaving a
 * trailing space does not re-show a notice everybody has already dismissed.
 *
 * DERIVED AT THE POINT OF USE, never stored beside the text. It briefly was a
 * field on SiteContent, and that was wrong: `getContent` returns its FALLBACK
 * outright when the sheet is unset or unreachable, so the stored id bypassed
 * derivation on exactly those paths and came back empty while the text did not
 * — the strip then rendered nothing at all.
 */
export function announcementId(text: string): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (!normalized) return "";

  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

/**
 * The pre-paint script, as source text for a `<script>` in <head>.
 *
 * FAILS TOWARD SHOWING. If localStorage throws — Safari in private mode, a
 * visitor who has blocked site data — the strip appears. That is the right way
 * round for a notice that asks nothing: the cost of showing it to somebody who
 * dismissed it once is one extra click, while the cost of hiding it wrongly is
 * that the announcement silently never ran.
 *
 * The id goes in through JSON.stringify so that nothing in it can break out of
 * the string literal. announcementId() returns base36, so there is nothing to
 * escape in practice — this is belt and braces against the day somebody
 * changes how the id is formed.
 */
export function announceScript(id: string): string {
  return `(function(){try{var i=${JSON.stringify(id)};if(!i)return;if(localStorage.getItem(${JSON.stringify(
    DISMISS_KEY
  )})===i)return;}catch(e){}document.documentElement.setAttribute(${JSON.stringify(
    ANNOUNCE_ATTR
  )},"on")})()`;
}

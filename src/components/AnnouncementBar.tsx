"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { DISMISS_KEY, ANNOUNCE_ATTR } from "@/lib/announcement";

/**
 * The site-wide announcement strip, above the navigation on every page.
 *
 * WHY VISIBILITY IS CSS AND NOT REACT STATE. The obvious build — read
 * localStorage in an effect, render the strip only if undismissed — shows the
 * strip to everybody for one frame and then rips it away from the people who
 * already dismissed it. The notice sits at the very top, so that frame is the
 * first thing every returning visitor sees.
 *
 * So the server always renders the strip (when there is one), and a blocking
 * script in <head> stamps `data-announce="on"` onto <html> BEFORE first paint
 * only for a visitor who has not dismissed this particular message. CSS in
 * globals.css hides the strip unless that attribute is present. Nothing
 * flashes, because the decision is made before anything is painted.
 *
 * Dismissing therefore does not set React state either: it writes localStorage
 * and removes the attribute, and the CSS does the rest in the same frame.
 *
 * NOTE THE CONTRAST WITH THE COOKIE NOTICE, which is deliberately the other
 * way round. That one has no dismiss at all, because dismissal is not an answer
 * to a consent question and a grey "no" beside a bright "yes" harvests
 * agreement. An announcement asks nothing, grants nothing and records no
 * decision — so a close control is exactly right here, and its absence would
 * just be a banner the visitor cannot get rid of.
 */

export interface AnnouncementBarProps {
  text: string;
  href: string;
  label: string;
  id: string;
}

export default function AnnouncementBar({
  text,
  href,
  label,
  id,
}: AnnouncementBarProps) {
  // No text, no strip — and no empty bar reserving space either.
  if (!text || !id) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, id);
    } catch {
      // Storage unavailable. The strip still closes for this page view; it
      // simply returns on the next one. Better than refusing to close.
    }
    document.documentElement.removeAttribute(ANNOUNCE_ATTR);
  }

  // An internal path uses Link; an off-site URL is a plain anchor that opens
  // in a new tab, the same split NewsCards makes. safeHttpUrl has already
  // refused anything that is not http(s) or a site-relative path.
  const isInternal = href.startsWith("/");
  const linkText = label || "Read more";

  return (
    <div className="announce bg-[#16294d] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-2.5">
        <p className="min-w-0 flex-1 text-center text-[13px] leading-snug text-slate-100 sm:text-sm">
          <span className="line-clamp-2 sm:line-clamp-1">
            {text}
            {href && (
              <>
                {" "}
                {isInternal ? (
                  <Link
                    href={href}
                    className="font-semibold text-[#E3C77A] underline decoration-[#C8A951]/50 underline-offset-2 transition-colors hover:text-[#C8A951]"
                  >
                    {linkText}
                  </Link>
                ) : (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#E3C77A] underline decoration-[#C8A951]/50 underline-offset-2 transition-colors hover:text-[#C8A951]"
                  >
                    {linkText}
                  </a>
                )}
              </>
            )}
          </span>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="-mr-2 shrink-0 rounded-md p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A951]"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

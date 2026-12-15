"use client";
import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, ChevronDown, BadgeCheck } from "lucide-react";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

export default function Hero() {
  return (
    /* py-32 IS NAVBAR CLEARANCE, NOT TASTE, and it must not go below the
       height of the bar.

       The navbar is `fixed` and transparent over this section, so nothing in
       the layout reserves room for it — this padding is the only thing that
       does. The section had none at all, which survived only while the bar was
       short: at h-10 it was about 72px and the centred content happened to
       clear it. Sizing the seal up took the bar to ~96px on mobile and ~104px
       from sm, and the first line in here is the gold "Philippine Military
       Academy Foundation, Inc." eyebrow, which then slid underneath and
       collided with the navbar's own wordmark.

       The padding is SYMMETRIC because `items-center` centres within the
       padding box: equal top and bottom keeps the content optically centred in
       the viewport, while top-only padding would shove it half the padding
       below centre on every screen tall enough not to need it.

       128px against a ~104px bar leaves 24px of margin. Anything that makes
       the bar taller again — a larger seal, a third line of brand text — has
       to be checked against this number, on a short viewport where the content
       overflows rather than a desktop one where it never reaches the top. */
    /* The announcement strip, when one is running, makes the fixed header
       taller than the 128px above — so its height is added to the top padding
       rather than left to collide with the eyebrow. --announce-h is 0px
       whenever no announcement is set, which is the usual case, so this is the
       same py-32 as before until staff raise one. See globals.css. */
    <section
      className="relative flex min-h-screen items-center overflow-hidden bg-[#0a1628] py-32"
      style={{ paddingTop: "calc(8rem + var(--announce-h))" }}
    >
      {/* THE PHOTOGRAPH, AND WHY THE DECORATION THAT WAS HERE IS GONE.
          This section previously drew its own atmosphere — the Foundation's
          seal sunk to 6%, a diagonal gold pattern, three drifting blurred
          glows and 26 animated embers — because there was no usable image.
          A photograph was tried then and dropped: the frames available were
          indoor event shots that turned to murk at an opacity safe for white
          type.

          The PMA crest wall is a different kind of frame and that is why it
          works where those failed. It is flat stone and large letterforms
          rather than a crowd, so it survives being darkened — texture and type
          degrade gracefully where faces turn to mush. All of the decoration
          above was removed rather than layered on top: the ghosted PMAFI seal
          would sit directly over the PMA crest, and embers over a photograph
          read as sensor noise.

          `priority` because this is the LCP element on the home page.
          `object-[70%_center]` holds the crest in the right of the frame as
          the viewport narrows, so it stays clear of the copy instead of
          sliding underneath it. */}
      <Image
        src="/pma-crest-wall.jpg"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[70%_center]"
      />

      {/* Overall navy multiply. Deliberately light: it darkens the wall enough
          to seat the section in the site's palette without washing the stone
          out to a flat tint. The scrim below is what actually protects the
          type.

          WAS /35, NOW /15. This layer covers the WHOLE frame, so at /35 the
          crest was being dimmed twice on the left — once here, once by the
          scrim — and once on the right, where there is no type to protect and
          therefore nothing to gain. The wall is flat stone and large
          letterforms, and that carving is the only reason this photograph works
          where earlier event frames failed; at /35 it was reading as a
          silhouette. Every bit of the gain from thinning it lands on the right
          of the frame, which is why the headline's contrast is unaffected and
          the scrim below did not have to move.

          Do not take it to 0. The wall is warm and bright at full strength, and
          the section stops reading as part of the site's navy palette. */}
      <div className="pointer-events-none absolute inset-0 bg-[#0a1628]/15" />

      {/* The scrim is a GRADIENT, not a panel. A hard-edged block behind the
          text leaves a seam running down the photograph; an eased left-to-right
          fade has no edge to notice. It is opaque at the left margin and gone
          by ~70%, which is what keeps the headline on near-solid navy while the
          crest stays legible.

          THE STOPS ARE RESPONSIVE, AND THAT IS THE WHOLE POINT. A percentage is
          measured against the viewport, but the text is not: the lede is
          `max-w-xl` inside a `max-w-7xl` container, so on a desktop it occupies
          about 45% of the width and never leaves the protected zone — while at
          390px it runs from 24px to 366px, which is 94% of the screen. The
          desktop stops therefore left the last third of every mobile line
          sitting on bare photograph, and the frame has a white flag and a
          serving officer's face exactly there; `text-slate-200/90` over a lit
          flag is the worst case on the page. Measured on a real mobile
          viewport, not inferred from a narrowed desktop window, which does not
          reproduce it.

          So mobile gets a scrim that is solid for longer and clears later, and
          `sm:` restores the desktop stops. Verify any change to these numbers at
          390x844 with the copy visible — the failure is invisible at desktop
          widths. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a1628] via-[#0a1628]/85 via-55% to-transparent to-95% sm:via-35% sm:to-70%" />

      {/* Vertical seating: a little weight at the top so the transparent navbar
          has something to sit on, and the usual bottom vignette. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0a1628]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#070f1d] to-transparent" />

      <div className="relative mx-auto w-full min-w-0 max-w-7xl px-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-2xl"
        >
          <motion.div variants={item}>
            {/* The Foundation's own name, in the eyebrow style used across the
                rest of the site. The rule sits before the text rather than
                flanking it, because the block is left-aligned now and a
                trailing rule would point at nothing. */}
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-[#C8A951] sm:text-sm">
              <span className="h-px w-8 shrink-0 bg-[#C8A951]/60" />
              Philippine Military Academy Foundation, Inc.
            </p>
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-8 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl sm:leading-[1.05] md:text-7xl"
          >
            Forging Leaders of
            <br />
            <span className="text-gold-shimmer">Integrity &amp; Excellence</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200/90"
          >
            PMAFI supports the Philippine Military Academy in developing officers
            of integrity, competence, and character — building the next
            generation of leaders dedicated to serving our nation.
          </motion.p>

          <motion.div
            variants={item}
            className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <Link
              href="/donate"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group bg-[#C8A951] px-8 font-semibold text-[#0a1628] shadow-[0_8px_30px_-8px_rgba(200,169,81,0.6)] transition-all hover:bg-[#8A6A22] hover:text-white hover:shadow-[0_12px_40px_-8px_rgba(200,169,81,0.5)]"
              )}
            >
              Support PMAFI
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/membership"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group border border-[#C8A951]/40 bg-[#C8A951]/10 text-[#C8A951] backdrop-blur-sm transition-all hover:border-[#C8A951]/70 hover:bg-[#C8A951]/20 hover:text-white"
              )}
            >
              <BadgeCheck className="mr-2 h-4 w-4" />
              Apply for Membership
            </Link>
            <Link
              href="/programs"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-white/15 bg-white/5 text-white backdrop-blur-sm hover:border-white/30 hover:bg-white/10 hover:text-white"
              )}
            >
              Our Programs
            </Link>
          </motion.div>

          <motion.p
            variants={item}
            className="mt-8 text-xs font-medium uppercase tracking-widest text-white/50"
          >
            Honor &middot; Loyalty &middot; Valor &middot; Country
          </motion.p>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <ChevronDown size={24} />
      </motion.div>
    </section>
  );
}

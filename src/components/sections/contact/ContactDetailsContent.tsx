"use client";
import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Mail, Phone, MessageSquare } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";

// Contact channels come from the staff-editable content sheet.
//
// A channel PMAFI hasn't confirmed is shown as "Coming soon" rather than hidden.
// Hiding it left visitors unable to tell whether the Foundation has no phone
// number or simply hasn't published one. We still never publish a guessed value
// — the moment the sheet has a real number, this becomes a live tel: link.
//
// SOCIAL LINKS ARE THE OPPOSITE: BLANK MEANS HIDDEN, not "Coming soon". The
// distinction is whether the Foundation is known to have the thing. PMAFI
// certainly has a telephone, so withholding the number is a gap worth naming;
// it may simply have no Instagram, and promising one it has never intended to
// open would be inventing a commitment. This matches the footer, which has
// always rendered only the links that exist.
export interface ContactDetailsContentProps {
  email: string;
  phone: string;
  facebook: string;
  instagram: string;
}

// NO RESPONSE-TIME PROMISE. "Response within 24 hours" was a commitment the
// Foundation had not made and cannot staff — a volunteer board and a shared
// inbox — and it was the first thing a visitor read on the page. Promising a
// deadline you miss is worse than promising nothing: the next message arrives
// asking why nobody replied.
const expectations = [
  {
    icon: MessageSquare,
    title: "No pressure to commit",
    description: "Ask anything about our work. We'll give you a clear, honest answer.",
  },
];

export default function ContactDetailsContent({
  email,
  phone,
  facebook,
  instagram,
}: ContactDetailsContentProps) {
  const socials = [
    ...(facebook
      ? [{ icon: FacebookIcon, label: "Facebook", href: facebook }]
      : []),
    ...(instagram
      ? [{ icon: InstagramIcon, label: "Instagram", href: instagram }]
      : []),
  ];

  const channels = [
    {
      icon: Mail,
      label: "Email",
      value: email,
      description:
        "Best for donation inquiries, partnerships, and membership details.",
      href: `mailto:${email}`,
    },
    phone
      ? {
          icon: Phone,
          label: "Phone / SMS",
          value: phone,
          description:
            "Call or text to speak with the Foundation team directly.",
          href: `tel:${phone.replace(/[^+\d]/g, "")}`,
        }
      : {
          icon: Phone,
          label: "Phone / SMS",
          value: "Coming soon",
          description:
            "We're confirming the Foundation's official number. In the meantime, email reaches us just as quickly.",
          href: undefined,
        },
  ];

  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-white py-24" ref={ref}>
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-start">

          {/* Contact channels */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-gold-ink">
              <span className="h-px w-8 bg-[#C8A951]/50" />
              Reach Us Directly
            </p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-[#1B2A4A]">
              Contact Information
            </h2>
            <p className="mt-4 text-lg text-slate-500">
              Choose the channel that works best for you. Either way, you&apos;re
              talking directly with the Foundation team.
            </p>

            <div className="mt-10 space-y-6">
              {channels.map(({ icon: Icon, label, value, description, href }, i) => {
                // An unconfirmed channel is a card, not a link — there is
                // nothing to click, and a dead <a> would still take focus.
                const Wrapper = href ? motion.a : motion.div;
                return (
                  <Wrapper
                    key={label}
                    {...(href ? { href } : {})}
                    initial={{ opacity: 0, y: 20 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
                    className={`group relative flex items-start gap-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 transition-all duration-300 ${
                      href
                        ? "hover:-translate-y-1 hover:border-[#C8A951]/40 hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(27,42,74,0.35)]"
                        : ""
                    }`}
                  >
                    {href && (
                      <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-[#C8A951] to-[#F0D080] transition-transform duration-300 group-hover:scale-x-100" />
                    )}
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                        href
                          ? "bg-[#1B2A4A]/10 text-[#1B2A4A] group-hover:scale-110 group-hover:bg-[#1B2A4A] group-hover:text-[#C8A951]"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                        {label}
                      </p>
                      <p
                        className={`mt-0.5 text-lg font-semibold ${
                          href
                            ? "text-slate-900 group-hover:text-[#1B2A4A]"
                            : "text-slate-500"
                        }`}
                      >
                        {value}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{description}</p>
                    </div>
                  </Wrapper>
                );
              })}
            </div>

            {/* FOLLOW THE FOUNDATION.
                Sits under the channels rather than beside them because it is
                not a way to reach PMAFI — it is a way to hear from it, and a
                visitor who came here to ask a question should meet the inbox
                first. The whole block disappears when no social link is set,
                which is what it did on this page until PMAFI opened the
                Facebook page: an empty "Follow us" heading over nothing reads
                as a site that has lost its links.

                target="_blank" with rel="noreferrer" — these are the only
                off-site links on the page, and a visitor mid-enquiry should not
                lose the contact details to a social tab. */}
            {socials.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.45 }}
                className="mt-10 border-t border-slate-200 pt-8"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Follow the Foundation
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  News of the Foundation&apos;s work, the programmes it funds,
                  and announcements for members and alumni.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {socials.map(({ icon: Icon, label, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-900 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C8A951]/40 hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(27,42,74,0.35)]"
                    >
                      <span className="text-[#1B2A4A] transition-colors group-hover:text-[#C8A951]">
                        <Icon size={18} />
                      </span>
                      {label}
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* What to expect */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
          >
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-gold-ink">
              <span className="h-px w-8 bg-[#C8A951]/50" />
              What to Expect
            </p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-[#1B2A4A]">
              We Keep It Simple
            </h2>
            <p className="mt-4 text-lg text-slate-500">
              Reaching out doesn&apos;t commit you to anything. We start with a
              conversation to understand how you&apos;d like to support PMAFI and
              the mission of the Academy.
            </p>

            <div className="mt-10 space-y-6">
              {expectations.map(({ icon: Icon, title, description }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.35 + i * 0.1 }}
                  className="flex items-start gap-5"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1B2A4A]/10 text-[#1B2A4A]">
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{title}</p>
                    <p className="mt-1 text-sm text-slate-500">{description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="mt-10 rounded-2xl border border-[#C8A951]/30 bg-[#C8A951]/[0.08] p-6"
            >
              <p className="text-sm font-semibold text-[#1B2A4A]">
                Planning a major donation or partnership?
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Email us at{" "}
                <a
                  href={`mailto:${email}`}
                  className="font-medium text-[#1B2A4A] underline decoration-[#C8A951]/50 underline-offset-2 transition-colors hover:text-[#C8A951]"
                >
                  {email}
                </a>{" "}
                with the details, and we&apos;ll come back to you with a clear
                next step on how to get involved.
              </p>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

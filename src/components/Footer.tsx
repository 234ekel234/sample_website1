import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import LogoMark from "@/components/LogoMark";
import CookieSettings from "@/components/CookieSettings";
import { getContent } from "@/lib/content";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";

// Social links come from the staff-editable content sheet. Any link left blank
// there is simply not rendered — we never publish a guessed URL.
type Social = { icon: typeof FacebookIcon; label: string; href: string };

const quickLinks = [
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Board of Trustees", href: "/about#board" },
  { label: "Membership", href: "/membership" },
  { label: "Donate", href: "/donate" },
  { label: "Contact", href: "/contact" },
];

export default async function Footer() {
  const { contact, social } = await getContent();

  const socials: Social[] = [
    ...(social.facebook
      ? [{ icon: FacebookIcon, label: "Facebook", href: social.facebook }]
      : []),
    ...(social.instagram
      ? [{ icon: InstagramIcon, label: "Instagram", href: social.instagram }]
      : []),
  ];

  return (
    <footer className="bg-[#0D1628] text-slate-400">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <LogoMark className="h-12 w-12 shrink-0" />
            <div>
              <p className="text-xl font-bold text-white">PMAFI</p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-[#C8A951]">
                Philippine Military Academy Foundation, Inc.
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed">
            An independent non-stock, non-profit foundation supporting the
            Philippine Military Academy in developing officers of integrity,
            competence, and character for the nation.
          </p>

          <div className="mt-6 flex gap-3">
            {socials.length === 0 && (
              <p className="text-sm text-slate-400">
                Social channels — coming soon
              </p>
            )}
            {socials.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-300 transition-colors hover:bg-[#C8A951] hover:text-[#0D1628]"
              >
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
            Quick Links
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            {quickLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="transition-colors hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white">
            Contact
          </p>
          <address className="space-y-2 text-sm not-italic">
            <p>
              <a
                href={`mailto:${contact.email}`}
                className="transition-colors hover:text-white"
              >
                {contact.email}
              </a>
            </p>
            {contact.address && (
              <p className="text-slate-400">{contact.address}</p>
            )}
            {/* Unconfirmed details say so, rather than vanishing — a missing
                line reads as "this Foundation has no phone number". */}
            {contact.phone ? (
              <p>
                <a
                  href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
                  className="transition-colors hover:text-white"
                >
                  {contact.phone}
                </a>
              </p>
            ) : (
              <p className="text-slate-400">Phone — coming soon</p>
            )}
          </address>
        </div>
      </div>

      <Separator className="bg-white/5" />

      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            © {new Date().getFullYear()} Philippine Military Academy Foundation,
            Inc. All rights reserved.
          </span>
          <CookieSettings />
        </span>
        <span className="sm:text-right">
          PMAFI is an independent foundation supporting the PMA — not an
          official website of the Philippine Military Academy or the AFP.
        </span>
      </div>
    </footer>
  );
}

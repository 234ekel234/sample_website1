import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingChat from "@/components/FloatingChat";
import { getContent } from "@/lib/content";
import { getFaqs } from "@/lib/faq";
import StructuredData from "@/components/StructuredData";
import Analytics from "@/components/Analytics";
import { ConsentProvider } from "@/components/ConsentProvider";
import CookieNotice from "@/components/CookieNotice";
import AnnouncementBar from "@/components/AnnouncementBar";
import { announceScript, announcementId } from "@/lib/announcement";
import { SITE_URL } from "@/lib/site";

const SITE_NAME = "PMAFI — Philippine Military Academy Foundation, Inc.";
const SITE_DESCRIPTION =
  "Supporting the Philippine Military Academy in developing officers of integrity, competence, and character — building the next generation of leaders for our nation.";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Absolute base for resolving OG / Twitter image URLs in shared links.
  metadataBase: new URL(SITE_URL),
  // Self-referencing canonical, resolved per route against metadataBase.
  // The app is reachable on two hosts — www.pmafi.org and the pmafi.vercel.app
  // deployment URL, which serves the same pages with a 200 rather than
  // redirecting. Without this, the two compete as duplicate content and the
  // free subdomain can outrank the domain PMAFI pays for.
  alternates: { canonical: "./" },
  // Pages set their own full "<Page> | PMAFI" titles; this is the home/default.
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: "PMAFI",
  keywords: [
    "PMAFI",
    "Philippine Military Academy Foundation",
    "Philippine Military Academy",
    "PMA",
    "Fort del Pilar",
    "military foundation",
    "scholarship",
    "donate",
    "membership",
  ],
  openGraph: {
    type: "website",
    siteName: "PMAFI",
    locale: "en_PH",
    url: SITE_URL,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    // og:image is supplied automatically by app/opengraph-image.tsx.
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The assistant's contact channels and approved answers both come from the
  // staff-editable sheet; blank values are hidden rather than guessed.
  const [{ contact, social, announcement }, faqs] = await Promise.all([
    getContent(),
    getFaqs(),
  ]);

  // Derived here, from the text that is actually about to render, so the
  // script's id and the strip's id cannot disagree — and so neither depends on
  // which path getContent took to produce the text.
  const announceId = announcementId(announcement.text);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // The announcement script below stamps data-announce onto this element
      // BEFORE React hydrates, which is the whole point of it — so the server
      // HTML and the client DOM differ here by design and React logs a
      // hydration mismatch without it. Scoped to <html>'s own attributes; it
      // does not reach any child, so nothing else can hide a real mismatch
      // behind it.
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        {/* BLOCKING, AND BEFORE PAINT. This stamps data-announce="on" onto
            <html> only for a visitor who has not dismissed this exact
            announcement, so the strip never appears for a frame and then
            vanishes — it sits at the very top, which would make that flash the
            first thing a returning visitor sees. It also sets the clearance
            the heroes read through --announce-h, which has to be right on the
            first paint rather than after an effect. Rendered only when there
            is an announcement, so the usual case ships no script at all.

            FIRST IN <body>, NOT IN A <head> OF OUR OWN. It was briefly the
            latter, and that broke the whole site: the App Router builds <head>
            itself, and a manual one fought it badly enough that the injected
            STYLESHEET went missing — which took every `position: relative` with
            it, so each `fill` image on the site reported a static parent. The
            page rendered unstyled. A plain script element here is parsed and
            executed before any markup below it, so the attribute is set long
            before the strip is painted and nothing flashes. A script is not a
            rendered box, so it costs this flex column nothing. */}
        {announceId && (
          <script
            dangerouslySetInnerHTML={{ __html: announceScript(announceId) }}
          />
        )}
        {/* The consent answer is read once here and shared, so the analytics
            script, the notice and the footer's "Cookie settings" cannot
            disagree about it. It wraps everything because the footer control
            needs it as much as the script does. */}
        <ConsentProvider>
          <StructuredData contact={contact} social={social} />
          {/* First in the body, so a keyboard visitor reaches the notice
              before the whole page rather than after it. It is `fixed`, so
              its position on screen is unaffected. */}
          <CookieNotice />
          <Navbar
            announcement={
              <AnnouncementBar
                text={announcement.text}
                href={announcement.href}
                label={announcement.label}
                id={announceId}
              />
            }
          />
          {children}
          <Footer />
          <FloatingChat
            email={contact.email}
            phone={contact.phone}
            faqs={faqs}
          />
          <Analytics />
        </ConsentProvider>
      </body>
    </html>
  );
}

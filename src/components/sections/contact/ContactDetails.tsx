import { getContent } from "@/lib/content";
import ContactDetailsContent from "@/components/sections/contact/ContactDetailsContent";

// Server component: reads contact details from the staff-editable content sheet
// and hands them to the client component that animates them.
//
// `social` travels with them because the contact page is where somebody looks
// for how to reach the Foundation, and a page the Foundation posts on is one of
// those ways. It is also what lets the assistant answer "are you on Facebook?"
// by pointing here rather than repeating the URL in faq.ts — see the note on
// the social block in ContactDetailsContent.
export default async function ContactDetails() {
  const { contact, social } = await getContent();

  return (
    <ContactDetailsContent
      email={contact.email}
      phone={contact.phone}
      facebook={social.facebook}
      instagram={social.instagram}
    />
  );
}

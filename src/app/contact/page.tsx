import { ContactView } from "@/components/contact/contact-view";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Marco Bosquez about backend, API and LLM integration roles, or 3D and illustration commissions.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactView />;
}

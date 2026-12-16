import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/ui/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about the site, partnerships, or press.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Questions about the site, partnerships, or press."
        tip={8}
        bordered
      />
      <div className="wrap pb-16 max-w-lg">
        <ContactForm />
      </div>
    </>
  );
}

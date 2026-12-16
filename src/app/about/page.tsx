import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Unstructured is a Sampark Foundation initiative bringing education research to Indian parents, teachers and school leaders.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Unstructured"
        description="Actionable insights from education research, in plain language."
        tip={8}
        bordered
      />
      <div className="wrap pb-16 max-w-[720px] font-serif text-lg leading-relaxed">
        <p>
          Unstructured is a Sampark Foundation initiative. The articles on this
          site turn education research into practical guidance for Indian
          parents, teachers, and school leaders.
        </p>
        <h2 id="write" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Write for Unstructured
        </h2>
        <p>
          We welcome pitches grounded in evidence and written for non-specialists.
          Guidelines and a pitch form will live here.
        </p>
        <h2 id="accessibility" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Accessibility
        </h2>
        <p>
          We aim to meet WCAG 2.2 Level AA: full keyboard use, visible focus, alt
          text on images, captions on video, and sufficient colour contrast.
        </p>
        <h2 id="help" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Help Center
        </h2>
        <p>FAQs about accounts, the newsletter, The Forum, and reading lists.</p>
        <h2 id="privacy" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Privacy Policy
        </h2>
        <p>How we collect, use, and protect personal data. Full policy text TBD.</p>
        <h2 id="cookies" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Cookie Policy
        </h2>
        <p>What cookies we use and why. Full policy text TBD.</p>
        <h2 id="terms" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Terms of Use
        </h2>
        <p>Terms for using Unstructured. Full legal text TBD.</p>
        <h2 id="copyright" className="font-serif font-bold text-3xl mt-12 scroll-mt-24">
          Copyright Information
        </h2>
        <p>
          © 2026 Sampark Foundation. Content may not be republished without
          permission.
        </p>
      </div>
    </>
  );
}

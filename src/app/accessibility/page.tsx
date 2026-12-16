import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "How Unstructured aims to meet WCAG 2.2 Level AA, and how to tell us when something gets in the way.",
};

export default function AccessibilityPage() {
  return (
    <StaticPage
      title="Accessibility"
      description="Unstructured should be readable and usable with a keyboard, a screen reader, and ordinary vision."
    >
      <p>
        We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at
        Level AA. That is a working standard for this site, not a badge we have
        finished earning. When a page falls short, we want to know.
      </p>
      <h2>What we design for</h2>
      <ul>
        <li>
          <strong>Keyboard.</strong> Menus, search, forms, the reading-list
          checkboxes and the account screens can be used without a pointer.
          Visible focus stays on the control you are on.
        </li>
        <li>
          <strong>Text.</strong> Body copy is real text, not an image of text.
          You can resize the browser. We do not disable zoom.
        </li>
        <li>
          <strong>Colour.</strong> Green on white is used for links and buttons
          at sizes and weights that stay readable. Information is not carried
          by colour alone: a ticked reading-list item is also struck through,
          and form errors are written out.
        </li>
        <li>
          <strong>Images.</strong> Photographs that carry meaning have alt text.
          Decorative marks are hidden from assistive technology.
        </li>
        <li>
          <strong>Video and audio.</strong> When we embed a talk or a clip, it
          needs captions. If a player arrives without them, treat that as a bug.
        </li>
        <li>
          <strong>Motion.</strong> If your system asks for reduced motion, we
          turn off non-essential transitions.
        </li>
        <li>
          <strong>Language.</strong> Pages are in English. When a piece uses
          Hindi, it is written as text so a screen reader can reach it, not as
          a picture of the word.
        </li>
      </ul>
      <h2>Known limits</h2>
      <p>
        Some older embedded players, and pages we have not rebuilt yet, may
        miss a label or a caption. The search box, the newsletter form and the
        Forum form are labelled. Reading-list progress is text (“3 of 4 read”)
        as well as a bar. Account data lives in this browser in the demo, which
        a shared computer will also see if you stay signed in.
      </p>
      <h2>Tell us</h2>
      <p>
        If you cannot reach a page, complete a form, or read a piece, write
        through the <Link href="/contact">contact form</Link>. Say the page
        address, what you were trying to do, and the browser or assistive tool
        you use. We reply to accessibility messages first.
      </p>
      <p>
        You can also read the <Link href="/help">Help Center</Link> and the{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </StaticPage>
  );
}

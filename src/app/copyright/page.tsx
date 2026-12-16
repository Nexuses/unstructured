import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Copyright Information",
  description:
    "Who owns the writing and images on Unstructured, and how to ask before you republish them.",
};

export default function CopyrightPage() {
  return (
    <StaticPage
      title="Copyright Information"
      description="© 2026 Sampark Foundation. What you may do with Unstructured’s writing, and how to ask for anything more."
    >
      <p>
        Unless a piece says otherwise, the text on Unstructured is owned by
        Sampark Foundation or used with permission from the contributor. The
        Unstructured name, the grid mark and the tagline “Unlocking The Magic
        Of Learning” are used by Sampark Foundation for this initiative.
      </p>
      <h2>What you may do</h2>
      <ul>
        <li>Read, link to, and share a piece with its headline and URL.</li>
        <li>
          Quote a short passage, with credit to the author and to Unstructured,
          and a link to the piece. The quotation should be no longer than the
          point you are discussing.
        </li>
        <li>
          Use a piece inside a school, with attribution, for a staff meeting or
          a parent workshop. That does not include putting our text into a paid
          product or a workbook you sell.
        </li>
      </ul>
      <h2>What needs permission</h2>
      <ul>
        <li>Republishing a whole piece, or most of one, on another site, in print, or in a newsletter that is not ours.</li>
        <li>Translating a piece.</li>
        <li>Using the mark, the wordmark or the tagline on your own materials.</li>
        <li>Using our headlines or summaries as if they were written by you.</li>
      </ul>
      <p>
        Write through the <Link href="/contact">contact form</Link> with the
        URL, what you want to do, where it will appear, and whether anyone is
        paying for that use. We answer reuse requests. Permission, if we give
        it, will be in writing and will be limited to what we described.
      </p>
      <h2>Contributors</h2>
      <p>
        Writers keep the copyright in pieces they create. They grant Sampark
        Foundation a non-exclusive licence to publish on Unstructured, in the
        newsletter, and in ordinary promotion of that piece. The detail offered
        to writers is on <Link href="/write-for-us">Write for Unstructured</Link>.
        A byline means that person wrote the piece, or, where we say so, that
        the desk edited an interview or a case.
      </p>
      <h2>Images</h2>
      <p>
        Photographs are used under the licence that came with them, often from
        Unsplash, or are ours. A photo credit on a piece overrides this page
        for that image. Do not lift a photograph from the site and reuse it.
        Download it from the source named in the credit, under that source’s
        own terms.
      </p>
      <h2>If we have used your work</h2>
      <p>
        If you believe a page uses your copyrighted work without permission,
        write via the <Link href="/contact">contact form</Link> with:
      </p>
      <ul>
        <li>the URL on Unstructured;</li>
        <li>a description of the work and where we can see an original;</li>
        <li>your name and a way to reach you;</li>
        <li>a statement that you are the rights holder, or authorised to act for them.</li>
      </ul>
      <p>
        We will take down or correct a page when the claim is sound. A request
        that is only a disagreement with an argument is not a copyright claim.
        Those belong in a letter to the editor, also via the contact form.
      </p>
      <p>
        Fair dealing under Indian copyright law is not something we can expand
        or shrink on this page. These rules are how we ask people to treat the
        publication. They do not waive a right the statute gives you.
      </p>
    </StaticPage>
  );
}

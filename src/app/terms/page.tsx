import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The rules for using Unstructured, including accounts, The Forum, and what the articles are — and are not — for.",
};

export default function TermsPage() {
  return (
    <StaticPage
      title="Terms of Use"
      description="The rules for reading and contributing to Unstructured. Last updated 15 December 2026."
    >
      <p>
        Unstructured is published by Sampark Foundation. By using the site you
        agree to these terms. If you do not agree, do not use the account, the
        Forum, or the newsletter. You may still close the tab.
      </p>
      <h2>The articles</h2>
      <p>
        Pieces on Unstructured explain education research in plain language.
        They are not medical, legal, psychological or financial advice, and
        they are not a substitute for a teacher’s judgement, a school’s policy,
        or a professional you have hired. Research is revised. A piece can be
        wrong, or right for a context that is not yours. Where a story describes
        a school, names and details may have been changed.
      </p>
      <h2>Accounts</h2>
      <p>
        You may read without an account. If you create one, you must be an
        adult, use an email you can access, and give a role that is honest
        enough for us to send you the right kind of piece. You are responsible
        for activity under that account. We may refuse or close an account that
        is used to abuse the Forum, to scrape the site, or to pretend to be
        someone else.
      </p>
      <p>
        The demo stores the account in your browser. Do not use a shared
        computer if you do not want the next person to see the name and email
        on the account. Download and deletion are described in{" "}
        <Link href="/account/settings">Account settings</Link> and the{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <h2>The Forum</h2>
      <p>If you post on The Forum you agree that:</p>
      <ul>
        <li>You are an adult. There is no student role, and we do not want posts from children.</li>
        <li>Your post is a question, a piece of feedback, or a suggestion. It is not an advertisement.</li>
        <li>You will not include another person’s private information, or a child’s full name.</li>
        <li>You will not post threats, harassment, or content that is illegal in India.</li>
        <li>Nothing is public until we have screened it. We may edit for length and clarity, decline a post, or remove one later.</li>
        <li>Readers cannot reply to each other. The answer, if we publish one, comes from the Unstructured team.</li>
        <li>One post a minute. A hidden field on the form is there to catch automated submissions. Do not fill it in.</li>
      </ul>
      <h2>Newsletter and notices</h2>
      <p>
        A newsletter signup is a request to hear from us. You can unsubscribe
        from any issue or from{" "}
        <Link href="/account/email-preferences">Email preferences</Link>.
        Notification permission is your browser’s decision. Choosing “Not now”
        on our prompt means we wait 30 days before asking again.
      </p>
      <h2>Acceptable use</h2>
      <p>You may not:</p>
      <ul>
        <li>copy the site in bulk, or use it to train a model, without written permission;</li>
        <li>break, overload, or probe the site beyond what a reader does;</li>
        <li>misrepresent a piece as something we did not publish, or strip it of its author and context.</li>
      </ul>
      <p>
        Ordinary sharing is welcome. The share buttons add campaign parameters
        so we can see which network a link came from. Quotation with credit, at
        a length that is fair, is fine. Republishing a whole piece is covered
        by the <Link href="/copyright">copyright page</Link>.
      </p>
      <h2>Our responsibility</h2>
      <p>
        We work carefully and we correct errors. We do not promise that the
        site will be uninterrupted, that every interpretation of a study is the
        only reasonable one, or that advice in a piece will produce a particular
        result in your classroom or household. To the extent Indian law allows,
        Sampark Foundation is not liable for loss arising from the use of the
        site or from reliance on a piece. Nothing in these terms limits
        liability that the law does not allow us to limit.
      </p>
      <h2>Law</h2>
      <p>
        These terms are governed by the laws of India. The{" "}
        <Link href="/privacy">Privacy Policy</Link> and this page are meant to
        be read together. If a line in these terms cannot be enforced, the rest
        still stands. We may update the terms; the date at the top will change
        when we do. Continuing to use an account after an update means you
        accept the new terms.
      </p>
    </StaticPage>
  );
}

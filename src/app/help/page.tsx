import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Help Center",
  description:
    "Answers about accounts, the newsletter, The Forum, reading lists, notifications and your data.",
};

const QUESTIONS: { q: string; a: ReactNode }[] = [
  {
    q: "Do I need an account to read?",
    a: (
      <p>
        No. Every article, reading list, newsletter issue and Forum answer is
        public. An account is for saving stories, following topics, and keeping
        reading-list ticks when you switch devices.
      </p>
    ),
  },
  {
    q: "How do I sign in?",
    a: (
      <p>
        Use Sign in in the header. On this demo, any email and password will
        open an account stored in this browser. A full launch will confirm the
        email address before the account is saved. If you see a banner asking
        you to confirm your email, use Resend link — that queues the message,
        it does not leave the browser until email is connected.
      </p>
    ),
  },
  {
    q: "What is My Library?",
    a: (
      <p>
        Stories you save, and the topics you follow. Follow a topic from a topic
        page. Saved stories and followed topics are listed under{" "}
        <Link href="/my-library">My Library</Link> and{" "}
        <Link href="/account/topic-feeds">Topic feeds</Link>.
      </p>
    ),
  },
  {
    q: "How does the newsletter work?",
    a: (
      <p>
        Each month we send one theme: a note from the editors and the pieces in
        that issue. Sign up with your email on the{" "}
        <Link href="/newsletter">newsletter page</Link> or in the Latest
        section. When Mailchimp is connected, you will get a confirmation email
        before you are added. Until then, the site tells you we received the
        address. You can turn the newsletter off under{" "}
        <Link href="/account/email-preferences">Email preferences</Link>.
      </p>
    ),
  },
  {
    q: "How does The Forum work?",
    a: (
      <p>
        You can ask a question, send feedback, or suggest a topic. Readers
        cannot reply to each other. Nothing you send is public until the team
        has read it. Your email is not shown on the post. You can send one post
        a minute. The rules are on <Link href="/the-forum">The Forum</Link>, and
        the data rules are in the <Link href="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    q: "How do reading-list ticks work?",
    a: (
      <p>
        On a Reading List, each source has a checkbox. The headline opens the
        source in a new tab and does not tick the box. Tick it yourself when
        you have read it. The line shows how many of the items are done, and a
        ticked item is struck through. Ticks stay in this browser. If you are
        signed in, they are also stored on your account, and they are included
        when you download your data.
      </p>
    ),
  },
  {
    q: "Will you ask to send notifications?",
    a: (
      <p>
        Not on your first visit. After that, we may ask near the end of an
        article, in the account menu, and on the{" "}
        <Link href="/account/notifications">notifications page</Link>. If you
        choose Not now, we wait 30 days before asking again. Allowing
        notifications only opens your browser’s own permission prompt. You can
        also turn categories off in notification settings without touching the
        browser prompt.
      </p>
    ),
  },
  {
    q: "How do I download or delete my data?",
    a: (
      <p>
        In <Link href="/account/settings">Account settings</Link>, Download my
        data saves a JSON file of the account stored in this browser, including
        saved stories, followed topics and reading-list progress. Delete my
        account removes that account from this browser, including those ticks.
        It does not yet call a remote server, because the demo account lives
        locally.
      </p>
    ),
  },
  {
    q: "Why can’t I find a story in search?",
    a: (
      <p>
        Search looks at headlines, summaries, author names, topics, formats and
        body text when we have it. Two letters are enough to start. A query
        without spaces still matches a phrase with spaces, so “screentime”
        finds “screen time”. A few common Hindi education words also match
        their usual Latin spellings, such as padhai and पढ़ाई. Filters on the{" "}
        <Link href="/search">search page</Link> narrow by topic, audience and
        format.
      </p>
    ),
  },
  {
    q: "How do I report an error or a barrier?",
    a: (
      <p>
        Use the <Link href="/contact">contact form</Link> for corrections,
        partnerships and press. For a page you cannot use with a keyboard or a
        screen reader, see <Link href="/accessibility">Accessibility</Link> and
        write to us the same way. Include the page address.
      </p>
    ),
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHeader
        title="Help Center"
        description="Accounts, the newsletter, The Forum, reading lists and notifications."
        bordered
      />
      <div className="wrap pb-20 max-w-[740px] pt-4">
        {QUESTIONS.map((item) => (
          <details
            key={item.q}
            className="group border-b border-[var(--line)] py-4"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-serif text-[22px] font-bold leading-snug [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden
                className="mt-1 shrink-0 font-sans text-[22px] font-medium leading-none text-[var(--mute)] group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="pt-3 font-serif text-[18px] leading-[1.65] text-[var(--ink)] [&_a]:text-[var(--acc)] [&_a]:underline [&_a]:underline-offset-2 [&_p]:m-0">
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

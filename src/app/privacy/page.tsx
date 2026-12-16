import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Unstructured collects, why, how long we keep it, and the rights you have over it.",
};

export default function PrivacyPage() {
  return (
    <StaticPage
      title="Privacy Policy"
      description="How Unstructured, a Sampark Foundation initiative, handles personal data. Last updated 15 December 2026."
    >
      <p>
        This policy covers the Unstructured website and the newsletter, Forum
        and account features on it. The organisation responsible is Sampark
        Foundation (“we”). Unstructured is one of its initiatives. This policy
        is written to be read, and to line up with the expectations of India’s
        Digital Personal Data Protection Act, 2023: a clear purpose, a limited
        collection, and a way to reach us.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>If you only read.</strong> Our host receives the usual
          technical data a web server needs: IP address, browser type, and the
          page requested. We use that to run and secure the site.
        </li>
        <li>
          <strong>Account.</strong> If you create an account we store your first
          name, email address, the role you chose (parent, teacher, school
          leader or other), your password in a form we cannot read back, the
          topics you follow, the stories you save, your email and notification
          preferences, and reading-list ticks. On this demo those details stay
          in your browser. A full account system will store them on our servers.
        </li>
        <li>
          <strong>Newsletter.</strong> Your email, the page you signed up from,
          and your role if we already know it. We keep a record that you asked
          to subscribe.
        </li>
        <li>
          <strong>Forum and contact.</strong> What you type into the Forum, the
          pitch form or the contact form, including your email. Forum posts that
          we publish show your first name, role and city if you gave them. They
          do not show your email.
        </li>
        <li>
          <strong>Reading lists and notifications.</strong> Which items you have
          ticked, whether you have visited before, and whether you declined
          notification permission. Those live in this browser. If you are signed
          in, reading-list ticks are also kept on the account.
        </li>
      </ul>
      <h2>Why we use it</h2>
      <ul>
        <li>To publish the site and keep it secure.</li>
        <li>To send the newsletter you asked for, and a confirmation when email delivery is connected.</li>
        <li>To answer a Forum post, a pitch or a contact message, and to tell you when a post is answered if you asked for that.</li>
        <li>To show you the stories you saved and the topics you follow.</li>
        <li>To remember reading-list progress and to honour a “not now” on notifications for 30 days.</li>
        <li>To understand, in aggregate, which stories are read. We do not sell personal data, and we do not use it to advertise third-party products.</li>
      </ul>
      <h2>Who else sees it</h2>
      <p>
        Staff and editors who need it to do the job. A hosting provider. An
        email or newsletter provider (Mailchimp, when connected) that sends
        messages you asked for. They may only use the data to provide that
        service. We do not give your email to advertisers.
      </p>
      <p>
        If the law requires us to disclose information, we do, and we say so
        unless the law forbids that.
      </p>
      <h2>How long we keep it</h2>
      <p>
        Account data lasts until you delete the account or ask us to. Newsletter
        addresses last until you unsubscribe. Forum submissions we do not
        publish are kept long enough to moderate and reply, then deleted or
        reduced to a non-identifying record. Contact messages are kept long
        enough to resolve the request. Server logs are kept for a short
        security window, then dropped.
      </p>
      <h2>Children</h2>
      <p>
        Unstructured is written for adults: parents, teachers and school
        leaders. We do not offer a student account, and we do not knowingly
        collect personal data from a child. If you believe we have, write to us
        and we will delete it.
      </p>
      <h2>Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>confirm what personal data we hold about you, and for a copy of it;</li>
        <li>correct something that is wrong;</li>
        <li>delete it, subject to records we must keep by law;</li>
        <li>withdraw consent where consent was the reason we were using it, including the newsletter.</li>
      </ul>
      <p>
        On the demo, <Link href="/account/settings">Account settings</Link> lets
        you download a JSON file of the account in this browser and delete that
        local account. For data we hold on a server, use the{" "}
        <Link href="/contact">contact form</Link> and put “Privacy” at the start
        of the message. We will respond to a clear request. You may also
        approach the Data Protection Board of India once the relevant procedure
        is open to you.
      </p>
      <h2>Cookies and similar storage</h2>
      <p>
        The detail is on the <Link href="/cookies">Cookie Policy</Link>. In
        short: we use browser storage for the demo account, reading-list ticks,
        a visit count, and a notification snooze. We do not use advertising
        cookies.
      </p>
      <h2>Changes</h2>
      <p>
        If we change this policy in a way that matters, we will update the date
        at the top and, where we have your email because of an account or a
        newsletter, we will tell you. The <Link href="/terms">Terms of Use</Link>{" "}
        cover the rules of using the site. <Link href="/copyright">Copyright</Link>{" "}
        covers the text and images.
      </p>
    </StaticPage>
  );
}

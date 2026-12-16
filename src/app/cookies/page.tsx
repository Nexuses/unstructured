import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "What Unstructured stores in your browser, why, and how to remove it.",
};

export default function CookiesPage() {
  return (
    <StaticPage
      title="Cookie Policy"
      description="What this site stores on your device. Last updated 15 December 2026."
    >
      <p>
        Unstructured uses a small amount of browser storage so the site can
        remember choices you made. Most of it is local storage, not a classic
        cookie. We describe both here because they do the same job from your
        point of view. We do not use advertising cookies, and we do not allow
        ad networks to follow you across other sites from our pages.
      </p>
      <h2>What is stored</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>What it is for</th>
            <th>How long</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>unstructured-demo-user</td>
            <td>
              Your demo account: name, email, role, saved stories, followed
              topics, email preferences, and reading-list progress if you are
              signed in.
            </td>
            <td>Until you delete the account or clear site data.</td>
          </tr>
          <tr>
            <td>unstructured-rl:…</td>
            <td>Which items you have ticked on a reading list, one list per story.</td>
            <td>Until you clear site data, or until you delete your account.</td>
          </tr>
          <tr>
            <td>unstructured-visit-count</td>
            <td>
              How many separate visits you have made, so we do not ask for
              notifications on the first one.
            </td>
            <td>Until you clear site data.</td>
          </tr>
          <tr>
            <td>unstructured-push-snooze-until</td>
            <td>The date after which we may ask about notifications again, if you chose Not now.</td>
            <td>30 days.</td>
          </tr>
          <tr>
            <td>unstructured-forum-last</td>
            <td>The time of your last Forum post, so the form can ask you to wait a minute.</td>
            <td>Used for one minute, then ignored. The value remains until you clear site data.</td>
          </tr>
          <tr>
            <td>Session flag</td>
            <td>Marks that this browser tab session has already been counted as a visit.</td>
            <td>Until you close the tab.</td>
          </tr>
        </tbody>
      </table>
      <h2>Analytics</h2>
      <p>
        When an analytics tool is switched on, we will name it here before it
        sets a cookie, say what it measures (which stories are read, not a
        profile for advertisers), and how to refuse it. Nothing in that
        category is set by the pages as they stand today.
      </p>
      <h2>How to remove it</h2>
      <p>
        Use your browser’s settings for cookies and site data, and clear data
        for this site. That signs you out and removes reading-list ticks stored
        only on this device. Deleting the account under{" "}
        <Link href="/account/settings">Account settings</Link> removes the
        account record and the reading-list ticks we stored for it in this
        browser.
      </p>
      <p>
        Browser permission for notifications is separate. If you have allowed
        or blocked notifications, change that in the browser’s site settings,
        not only by clearing storage.
      </p>
      <p>
        Questions: the <Link href="/contact">contact form</Link>. The wider
        rules are in the <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </StaticPage>
  );
}

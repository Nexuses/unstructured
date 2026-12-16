import type { Metadata } from "next";
import Link from "next/link";
import { PitchForm } from "@/components/ui/PitchForm";
import { StaticPage } from "@/components/ui/StaticPage";

export const metadata: Metadata = {
  title: "Write for Unstructured",
  description:
    "Guidelines and a pitch form for teachers, school leaders, researchers and writers who want to contribute to Unstructured.",
};

export default function WriteForUsPage() {
  return (
    <StaticPage
      title="Write for Unstructured"
      description="We publish reported, practical pieces for Indian parents, teachers and school leaders."
    >
      <p>
        A useful Unstructured piece leaves the reader with one decision they
        can make this week. We are glad to hear from teachers, school leaders,
        researchers and journalists who can write that way, in English, for a
        reader who is not a specialist.
      </p>
      <h2>What we look for</h2>
      <ul>
        <li>
          A question a parent, teacher or principal is already asking, not a
          tour of a theory.
        </li>
        <li>
          Evidence you can point to: a study, a public dataset, a policy, or a
          classroom example you have permission to describe.
        </li>
        <li>
          Advice that survives a class of forty or a household with one phone.
          If the only version of the idea needs a lab school, say so.
        </li>
        <li>
          A length that fits the idea. Most pieces are 800 to 1,400 words. An
          Expert Talk is an edited interview. A Classroom Case is one decision,
          told in order.
        </li>
      </ul>
      <h2>What we do not publish</h2>
      <ul>
        <li>Product announcements, unmodified press releases, or pieces that exist to sell a service.</li>
        <li>Advice that tells families to spend money they may not have, without saying so.</li>
        <li>Anonymous attacks on a named school, teacher or child.</li>
        <li>Work written entirely by a chatbot and sent to us unedited. You may use tools. You must check every claim and stand behind the piece.</li>
      </ul>
      <h2>How editing works</h2>
      <p>
        If we want the piece, an editor will say so before you write the full
        draft, unless you have already written it. We edit for clarity, length
        and fairness. We do not publish until you have seen the edited version.
        Sources stay in the piece. Where a child or a teacher could be
        identified, we change details and tell the reader we have done that.
      </p>
      <p>
        You keep the copyright. You grant Sampark Foundation a non-exclusive
        licence to publish the piece on Unstructured, in the newsletter, and in
        ordinary promotion of that piece. We ask not to publish the same piece
        elsewhere until two weeks after it appears here, unless we agree
        otherwise. Fees, if any, are agreed in writing before assignment. Many
        pieces are unpaid.
      </p>
      <p>
        Corrections go on the piece. Write via the <Link href="/contact">contact form</Link> if
        you see an error in something already published, whether or not you wrote it.
      </p>
      <h2>Pitch a story</h2>
      <p>
        Tell us the headline you would put on it, who it is for, the evidence
        you will use, and what the reader should do differently. A pitch of
        half a page is enough. We read every pitch. We reply when we want to
        commission or when we need a sharper question. Silence after three
        weeks means we are not taking it.
      </p>
      <PitchForm />
    </StaticPage>
  );
}

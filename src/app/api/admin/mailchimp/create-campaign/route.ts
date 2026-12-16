import { isDenied, readJson, requireApiSession } from "@/lib/admin-api";
import { getStore } from "@/lib/cms/store";
import { createMailchimpCampaign } from "@/lib/integrations/mailchimp";

export async function POST(request: Request) {
  const session = await requireApiSession();
  if (isDenied(session)) return session;
  const body = await readJson(request);
  const slug = String(body.slug || "");
  const store = await getStore();
  const issue = store.newsletter.find((item) => item.slug === slug);
  if (!issue) return Response.json({ ok: false, error: "Issue not found" }, { status: 404 });
  const stories = issue.articleIds
    .map((id) => store.articles.find((article) => article.id === id))
    .filter((article) => Boolean(article));
  const html = `
    <h1>${escapeHtml(issue.title.join(" "))}</h1>
    <p>${escapeHtml(issue.month)}</p>
    <p>${escapeHtml(issue.note)}</p>
    ${stories
      .map(
        (article) =>
          `<h2>${escapeHtml(article!.t)}</h2><p>${escapeHtml(article!.d)}</p><p><a href="${process.env.NEXT_PUBLIC_SITE_URL || ""}/articles/${article!.id}">Read</a></p>`,
      )
      .join("")}
  `;
  const result = await createMailchimpCampaign({
    subject: issue.title.join(" "),
    title: `${issue.month}: ${issue.title.join(" ")}`,
    previewText: issue.note,
    html,
  });
  return Response.json(result, { status: result.ok ? 200 : result.error === "Not configured" ? 200 : 502 });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type IntegrationResult<T = undefined> = {
  ok: boolean;
  error?: string;
  data?: T;
};

function config() {
  const key = process.env.MAILCHIMP_API_KEY;
  const audience = process.env.MAILCHIMP_AUDIENCE_ID;
  const prefix = process.env.MAILCHIMP_SERVER_PREFIX || key?.split("-").pop();
  if (!key || !audience || !prefix) return null;
  return { key, audience, prefix };
}

async function mailchimp(path: string, method: string, body?: unknown) {
  const cfg = config();
  if (!cfg) return { ok: false as const, error: "Not configured", status: 0, json: null };
  const response = await fetch(`https://${cfg.prefix}.api.mailchimp.com/3.0${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`unstructured:${cfg.key}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await response.json().catch(() => null)) as { title?: string; detail?: string; id?: string } | null;
  if (!response.ok) {
    return {
      ok: false as const,
      error: json?.detail || json?.title || `Mailchimp error ${response.status}`,
      status: response.status,
      json,
    };
  }
  return { ok: true as const, error: undefined, status: response.status, json };
}

export async function subscribeToMailchimp(input: {
  email: string;
  source?: string;
  role?: string;
}): Promise<IntegrationResult<{ already?: boolean }>> {
  const cfg = config();
  if (!cfg) return { ok: false, error: "Not configured" };
  const result = await mailchimp(`/lists/${cfg.audience}/members`, "POST", {
    email_address: input.email,
    status: "pending",
    merge_fields: {
      SOURCE: input.source || "website",
      ROLE: input.role || "",
    },
    tags: ["unstructured"],
  });
  if (!result.ok && result.status === 400 && /exists/i.test(result.error || "")) {
    return { ok: true, data: { already: true } };
  }
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true };
}

export async function createMailchimpCampaign(input: {
  subject: string;
  title: string;
  html: string;
  previewText?: string;
}): Promise<IntegrationResult<{ campaignId: string }>> {
  const cfg = config();
  if (!cfg) return { ok: false, error: "Not configured" };
  const replyTo = process.env.MAILCHIMP_REPLY_TO || process.env.ADMIN_EMAIL;
  if (!replyTo) return { ok: false, error: "Not configured" };
  const templateId = process.env.MAILCHIMP_TEMPLATE_ID;
  const created = await mailchimp("/campaigns", "POST", {
    type: "regular",
    recipients: { list_id: cfg.audience },
    settings: {
      subject_line: input.subject,
      title: input.title,
      from_name: process.env.MAILCHIMP_FROM_NAME || "Unstructured",
      reply_to: replyTo,
      preview_text: input.previewText || "",
      ...(templateId ? { template_id: Number(templateId) } : {}),
    },
  });
  if (!created.ok || !created.json?.id) return { ok: false, error: created.error || "Mailchimp did not return a campaign." };
  const content = await mailchimp(`/campaigns/${created.json.id}/content`, "PUT", { html: input.html });
  if (!content.ok) return { ok: false, error: content.error };
  return { ok: true, data: { campaignId: created.json.id } };
}

export async function sendPush(input: {
  title: string;
  body: string;
  url?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const webhook = process.env.PUSH_WEBHOOK_URL;
  const appId = process.env.ONESIGNAL_APP_ID;
  const apiKey = process.env.ONESIGNAL_REST_API_KEY || process.env.ONESIGNAL_API_KEY;
  if (!webhook && !(appId && apiKey)) return { ok: false, error: "Not configured" };
  try {
    if (webhook) {
      const response = await fetch(webhook, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.PUSH_WEBHOOK_SECRET
            ? { Authorization: `Bearer ${process.env.PUSH_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify(input),
      });
      if (!response.ok) return { ok: false, error: `Push webhook error ${response.status}` };
      return { ok: true };
    }
    const response = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        app_id: appId,
        target_channel: "push",
        included_segments: ["Subscribed Users"],
        headings: { en: input.title },
        contents: { en: input.body },
        url: input.url || undefined,
      }),
    });
    if (!response.ok) {
      const text = await response.text();
      return { ok: false, error: text.slice(0, 240) || `Push error ${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Push failed" };
  }
}

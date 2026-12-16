import type { WhatThisMeans } from "@/lib/cms/types";

export type AiDraft = {
  inBrief: string[];
  whatThisMeans: WhatThisMeans;
};

export async function draftEditorialBoxes(input: {
  title: string;
  dek: string;
  body?: string;
}): Promise<{ ok: true; draft: AiDraft } | { ok: false; error: string }> {
  const key = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  if (!key) return { ok: false, error: "Not configured" };
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  try {
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You draft editorial boxes for Unstructured, a plain-language education publication for Indian parents, teachers, and school leaders. Never invent citations. Return JSON with inBrief (array of exactly 3 strings: the worry, what the research says, what to do) and whatThisMeans {parents, teachers, leaders}, each an array of 2 or 3 short practical lines.",
          },
          {
            role: "user",
            content: JSON.stringify({
              title: input.title,
              dek: input.dek,
              body: (input.body || "").slice(0, 6000),
            }),
          },
        ],
      }),
    });
    const json = (await response.json()) as {
      error?: { message?: string };
      choices?: { message?: { content?: string } }[];
    };
    if (!response.ok) return { ok: false, error: json.error?.message || `AI error ${response.status}` };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return { ok: false, error: "AI returned an empty draft." };
    const parsed = JSON.parse(content) as {
      inBrief?: unknown;
      whatThisMeans?: { parents?: unknown; teachers?: unknown; leaders?: unknown };
    };
    const lines = (value: unknown) =>
      Array.isArray(value) ? value.map((item) => String(item || "").trim()).filter(Boolean) : [];
    const inBrief = lines(parsed.inBrief).slice(0, 3);
    while (inBrief.length < 3) inBrief.push("");
    return {
      ok: true,
      draft: {
        inBrief,
        whatThisMeans: {
          parents: lines(parsed.whatThisMeans?.parents).slice(0, 4),
          teachers: lines(parsed.whatThisMeans?.teachers).slice(0, 4),
          leaders: lines(parsed.whatThisMeans?.leaders).slice(0, 4),
        },
      },
    };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "AI draft failed" };
  }
}

const BLOCK = [
  "viagra",
  "cialis",
  "casino",
  "crypto airdrop",
  "buy followers",
  "seo service",
  "work from home",
];

export function spamFlags(text: string) {
  const reasons: string[] = [];
  if (/https?:\/\//i.test(text) || /\bwww\./i.test(text)) reasons.push("contains a link");
  const lower = text.toLowerCase();
  if (BLOCK.some((word) => lower.includes(word))) reasons.push("suspicious language");
  return { flagged: reasons.length > 0, reasons };
}

/** Cloudflare Turnstile siteverify. Passes when secret is unset (local/dev). */
export async function verifyTurnstile(token: string | undefined, ip?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true as const, skipped: true };
  if (!token) return { ok: false as const, error: "Complete the human check." };
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (ip) body.set("remoteip", ip);
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const json = (await response.json()) as { success?: boolean };
    if (!json.success) return { ok: false as const, error: "Human check failed. Try again." };
    return { ok: true as const, skipped: false };
  } catch {
    return { ok: false as const, error: "Human check unavailable. Try again." };
  }
}

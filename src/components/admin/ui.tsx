"use client";

export const inputClass =
  "w-full min-h-10 border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--ink)]";
export const labelClass = "grid gap-1.5 text-sm font-medium text-[var(--ink)]";

export function AdminHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h1 className="text-[26px] font-semibold tracking-tight m-0">{title}</h1>
      {action}
    </div>
  );
}

export function Notice({ error, message }: { error?: string; message?: string }) {
  if (!error && !message) return null;
  return (
    <p className={`text-sm m-0 ${error ? "text-[#9b1c1c]" : "text-[var(--acc)]"}`} role="status">
      {error || message}
    </p>
  );
}

export async function adminSend(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({ ok: false, error: "Bad response" }))) as {
    ok?: boolean;
    error?: string;
  } & Record<string, unknown>;
  if (!response.ok || data.ok === false) {
    const error = new Error(data.error || `Request failed (${response.status})`) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }
  return data;
}

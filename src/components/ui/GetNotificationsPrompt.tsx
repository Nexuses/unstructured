"use client";

import { useEffect, useRef, useState } from "react";

const VISIT_KEY = "unstructured-visit-count";
const SESSION_KEY = "unstructured-visit-marked";
const SNOOZE_KEY = "unstructured-push-snooze-until";
const SUB_KEY = "unstructured-push-subscribed";

function cooldownMs(days: number) {
  const safe = Number.isFinite(days) && days > 0 ? days : 30;
  return safe * 24 * 60 * 60 * 1000;
}

function initialCooldownDays() {
  const raw = process.env.NEXT_PUBLIC_PUSH_DECLINE_COOLDOWN_DAYS;
  const days = Number(raw);
  return raw && Number.isFinite(days) && days > 0 ? days : 30;
}

export function markSiteVisit() {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(SESSION_KEY)) {
      window.dispatchEvent(new Event("unstructured:visit"));
      return;
    }
    sessionStorage.setItem(SESSION_KEY, "1");
    const next = Number(localStorage.getItem(VISIT_KEY) || "0") + 1;
    localStorage.setItem(VISIT_KEY, String(Number.isFinite(next) ? next : 1));
    window.dispatchEvent(new Event("unstructured:visit"));
  } catch {
    /* private mode */
  }
}

type Gate =
  | { kind: "ask" }
  | { kind: "granted" }
  | { kind: "denied" }
  | { kind: "unsupported" }
  | { kind: "first" }
  | { kind: "snooze"; until: number };

function readGate(): Gate {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return { kind: "unsupported" };
  }
  if (Notification.permission === "granted" && localStorage.getItem(SUB_KEY) === "1") {
    return { kind: "granted" };
  }
  if (Notification.permission === "denied") return { kind: "denied" };
  const until = Number(localStorage.getItem(SNOOZE_KEY) || "0");
  if (until > Date.now()) return { kind: "snooze", until };
  const visits = Number(localStorage.getItem(VISIT_KEY) || "0");
  if (visits < 2) return { kind: "first" };
  return { kind: "ask" };
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

export function GetNotificationsPrompt({
  variant = "inline",
}: {
  variant?: "article" | "inline" | "account";
}) {
  const [gate, setGate] = useState<Gate>({ kind: "first" });
  const [nearEnd, setNearEnd] = useState(false);
  const [note, setNote] = useState("");
  const daysRef = useRef(initialCooldownDays());
  const vapidRef = useRef(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "");

  useEffect(() => {
    markSiteVisit();
    const sync = () => setGate(readGate());
    sync();
    window.addEventListener("unstructured:visit", sync);
    return () => window.removeEventListener("unstructured:visit", sync);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/push/subscribe")
      .then((response) => response.json())
      .then((data: { cooldownDays?: number; vapidPublicKey?: string }) => {
        if (cancelled) return;
        if (data?.cooldownDays) daysRef.current = data.cooldownDays;
        if (data?.vapidPublicKey) vapidRef.current = data.vapidPublicKey;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (variant !== "article" || gate.kind !== "ask") return;
    const node = document.getElementById("article-end");
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNearEnd(true);
      },
      { rootMargin: "0px 0px 160px 0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [variant, gate.kind]);

  function decline() {
    const until = Date.now() + cooldownMs(daysRef.current);
    localStorage.setItem(SNOOZE_KEY, String(until));
    setGate({ kind: "snooze", until });
    setNote("");
  }

  async function allow() {
    if (typeof Notification === "undefined") {
      setNote("This browser does not support notifications.");
      setGate({ kind: "unsupported" });
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === "denied") {
        setGate(readGate());
        setNote("Notifications stay off in this browser.");
        return;
      }
      if (result !== "granted") {
        setGate(readGate());
        setNote("Notifications stay off until you allow them.");
        return;
      }
      const subscribed = await subscribePush(vapidRef.current);
      if (subscribed.ok) localStorage.setItem(SUB_KEY, "1");
      setGate(readGate());
      setNote(subscribed.message);
    } catch {
      setNote("We couldn’t open the browser permission prompt.");
    }
  }

  if (variant === "account") {
    if (gate.kind !== "ask") return null;
    return (
      <div className="px-4 py-2.5 border-t border-[var(--line)] grid gap-1">
        <button
          type="button"
          className="text-left text-sm font-semibold hover:text-[var(--acc)]"
          onClick={allow}
        >
          Get notifications
        </button>
        <button
          type="button"
          className="text-left text-[12.5px] text-[var(--mute)] hover:text-[var(--ink)]"
          onClick={decline}
        >
          Not now
        </button>
        {note ? <p className="m-0 text-[12.5px] font-semibold text-[var(--acc)]">{note}</p> : null}
      </div>
    );
  }

  if (variant === "article" && !(gate.kind === "ask" && nearEnd) && !note) return null;
  if (variant === "inline" && gate.kind === "first") return null;

  const snoozeLabel =
    gate.kind === "snooze"
      ? `You asked us to wait. We will offer this again after ${new Date(gate.until).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.`
      : "";

  return (
    <aside
      className={`font-sans border border-[var(--line)] bg-[var(--soft)] p-5 rounded-lg ${
        variant === "article" ? "mt-10" : ""
      }`}
    >
      <h2 className="font-serif font-bold text-[22px] m-0 mb-2 tracking-[-0.02em]">
        Get notifications on this device
      </h2>
      {note ? <p className="m-0 mb-3 text-sm font-semibold text-[var(--acc)]">{note}</p> : null}
      {gate.kind === "granted" && !note ? (
        <p className="m-0 text-sm font-semibold text-[var(--acc)]">
          This browser can already send notifications.
        </p>
      ) : gate.kind === "denied" ? (
        <p className="m-0 text-sm leading-relaxed">
          Notifications are blocked in this browser. You can allow them from the
          site settings in your browser.
        </p>
      ) : gate.kind === "unsupported" ? (
        <p className="m-0 text-sm leading-relaxed">
          This browser does not offer notifications.
        </p>
      ) : gate.kind === "snooze" ? (
        <p className="m-0 text-sm leading-relaxed">{snoozeLabel}</p>
      ) : gate.kind === "ask" ? (
        <>
          <p className="m-0 mb-4 text-[15px] leading-relaxed text-[var(--ink)]">
            We can tell you when a topic you follow has a new piece, or when the
            team answers a Forum post. We do not ask on your first visit.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={allow}>
              Allow notifications
            </button>
            <button type="button" className="btn-ghost" onClick={decline}>
              Not now
            </button>
          </div>
        </>
      ) : null}
    </aside>
  );
}

async function subscribePush(vapidPublicKey: string): Promise<{ ok: boolean; message: string }> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return {
      ok: false,
      message: "Notifications are allowed. This browser cannot receive push alerts.",
    };
  }
  const key = vapidPublicKey.trim();
  if (!key) {
    return {
      ok: false,
      message: "Notifications are allowed. Add a VAPID public key to deliver push alerts.",
    };
  }
  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ||
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key),
    }));
  const response = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription.toJSON()),
  });
  if (!response.ok) {
    return { ok: false, message: "Notifications are allowed, but this device was not saved." };
  }
  return { ok: true, message: "Notifications are on for this device." };
}

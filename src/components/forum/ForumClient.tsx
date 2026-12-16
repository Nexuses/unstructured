"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { TOPIC_ORDER, TOPICS } from "@/data/topics";
import { articleHref, topicName } from "@/lib/content";
import type { ForumPost } from "@/lib/types";
import { GridIcon } from "@/components/ui/GridIcon";

const field =
  "w-full min-h-11 text-base px-3 border-[1.5px] border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]";

const ROLES = ["Parent", "Teacher", "School leader", "Other"] as const;
const SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim();

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: { sitekey: string; callback: (token: string) => void },
  ) => void;
};

function turnstileApi() {
  return (window as Window & { turnstile?: TurnstileApi }).turnstile;
}

export function ForumClient({ posts }: { posts: ForumPost[] }) {
  const [type, setType] = useState("Question");
  const [topic, setTopic] = useState("");
  const [role, setRole] = useState("");
  const [firstName, setFirstName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const rendered = useRef(false);

  useEffect(() => {
    if (!SITE_KEY || !widgetRef.current || rendered.current) return;
    const element = widgetRef.current;
    function render() {
      const api = turnstileApi();
      if (!api || rendered.current) return;
      rendered.current = true;
      api.render(element, {
        sitekey: SITE_KEY,
        callback: (token) => setTurnstileToken(token),
      });
    }
    if (turnstileApi()) {
      render();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>("script[data-turnstile='1']");
    if (existing) {
      if (existing.dataset.ready === "1") render();
      else existing.addEventListener("load", render);
      return () => existing.removeEventListener("load", render);
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.dataset.turnstile = "1";
    script.onload = () => {
      script.dataset.ready = "1";
      render();
    };
    document.head.appendChild(script);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (SITE_KEY && !turnstileToken) {
      setError(true);
      setMsg("Complete the verification check, then send.");
      return;
    }
    setBusy(true);
    setError(false);
    setMsg("");
    try {
      const response = await fetch("/api/forum/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          topic,
          role,
          firstName,
          city,
          email,
          text,
          company,
          website,
          turnstileToken,
          "cf-turnstile-response": turnstileToken,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (!response.ok || data?.ok === false) {
        setError(true);
        setMsg(data?.error || "We couldn’t send that post just now.");
        return;
      }
      setDone(true);
      setError(false);
      setMsg(data?.message || "Thank you. Your post will appear once our team has reviewed it.");
    } catch {
      setError(true);
      setMsg("We couldn’t send that post just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap pb-16">
      <header className="pt-11 pb-8">
        <h1 className="font-serif font-bold text-[clamp(36px,4.8vw,56px)] leading-[1.04] m-0 mb-3">
          The Forum
        </h1>
        <p className="text-lg text-[var(--mute)] max-w-[64ch] m-0">
          Ask a question, share feedback, or suggest a topic. The Unstructured
          team answers every post in public. Readers can&apos;t reply to each other.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-10 items-start">
        <div className="order-2 lg:order-1">
          {posts.map((p) => (
            <article
              key={p.id}
              id={p.id}
              className="py-6 border-b border-[var(--line)] scroll-mt-[90px]"
            >
              <div className="flex items-center gap-3 justify-end text-right mb-2.5">
                <div>
                  <b className="text-[15px]">{p.who || "A reader"}</b>
                  <span className="text-[var(--mute)] text-sm"> · {p.role}</span>
                  <small className="block text-[var(--mute)] text-[12.5px] font-semibold mt-0.5">
                    {p.type} · {topicName(p.tp)} · {p.city} · {p.ago}
                  </small>
                </div>
                <div className="avatar w-10 h-10 grid place-items-center bg-[var(--navy)] text-white font-bold text-base shrink-0">
                  {(p.who || "A")[0]}
                </div>
              </div>

              <div className="ml-auto mr-2 max-w-[86%] w-fit bg-[var(--soft)] border border-[var(--line)] text-[var(--ink)] p-4 text-base leading-normal font-medium whitespace-pre-line rounded-2xl">
                <p className="m-0">{p.q}</p>
              </div>

              {p.a ? (
                <div className="flex gap-3 items-end mt-4 max-w-[90%]">
                  <GridIcon tip={8} className="w-9 h-9 shrink-0" />
                  <div className="bg-[var(--soft)] p-4 text-[15.5px] leading-normal ml-2">
                    <b className="block text-[13px] mb-1">Unstructured team</b>
                    <p className="m-0 mb-2">{p.a}</p>
                    {p.link && (
                      <Link
                        href={articleHref(p.link)}
                        className="text-sm font-bold text-[var(--acc)] after:content-['_\2192']"
                      >
                        Related article
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <p className="mt-3.5 mb-0 text-[13.5px] font-bold text-[var(--mute)]">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#F2B705] mr-2 align-middle" />
                  Waiting for a reply
                </p>
              )}
            </article>
          ))}
        </div>

        <form
          id="ask"
          className="order-1 lg:order-2 sticky top-[76px] bg-[var(--soft)] p-6 grid gap-3.5 scroll-mt-[90px]"
          onSubmit={onSubmit}
        >
          <h2 className="font-serif font-bold text-2xl m-0">Ask the team</h2>
          {done ? (
            <p className="text-sm font-semibold text-[var(--acc)] m-0" aria-live="polite">
              {msg}
            </p>
          ) : (
            <>
              <p className="m-0 text-[14.5px] text-[var(--mute)]">
                Adults only. Nothing is published until we screen it.
              </p>

              <div className="h-0 overflow-hidden" aria-hidden="true">
                <label>
                  Company
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </label>
                <label>
                  Website
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </label>
              </div>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                Type
                <select
                  required
                  className={field}
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                >
                  <option>Question</option>
                  <option>Feedback</option>
                  <option>Suggestion</option>
                </select>
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                Topic
                <select
                  required
                  className={field}
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                >
                  <option value="" disabled>
                    Choose a topic
                  </option>
                  {TOPIC_ORDER.map((slug) => (
                    <option key={slug} value={slug}>
                      {TOPICS[slug].name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                I&apos;m a
                <select
                  required
                  className={field}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {ROLES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                First name{" "}
                <span className="font-medium text-[var(--mute)]">(optional)</span>
                <input
                  className={field}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  autoComplete="given-name"
                />
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                City <span className="font-medium text-[var(--mute)]">(optional)</span>
                <input
                  className={field}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  autoComplete="address-level2"
                />
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                Email
                <input
                  type="email"
                  required
                  className={field}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                />
                <span className="font-medium text-[12.5px] text-[var(--mute)]">
                  Never shown on the site — only used to tell you when you&apos;re answered.
                </span>
              </label>

              <label className="grid gap-1.5 text-[13.5px] font-semibold">
                Your post
                <textarea
                  required
                  maxLength={1200}
                  className={`${field} min-h-[130px] resize-y`}
                  placeholder="Up to 1,200 characters"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
              </label>

              <label className="flex items-start gap-2.5 text-[13.5px] font-medium">
                <input
                  type="checkbox"
                  required
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-[var(--blue)]"
                />
                I agree to the Forum rules and Privacy Policy
              </label>

              {SITE_KEY ? (
                <div>
                  <div ref={widgetRef} />
                  <input type="hidden" name="cf-turnstile-response" value={turnstileToken} />
                </div>
              ) : null}

              <button type="submit" className="justify-self-start btn-primary" disabled={busy}>
                {busy ? "Sending…" : "Send"}
              </button>

              {msg && (
                <p
                  className={`text-sm font-semibold m-0 ${error ? "text-red-700" : "text-[var(--acc)]"}`}
                  aria-live="polite"
                >
                  {msg}
                </p>
              )}
            </>
          )}
        </form>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminHeader, Notice, adminSend, inputClass, labelClass } from "@/components/admin/ui";
import { ARTICLE_STATUSES, type ArticleStatus, type Author, type CmsArticle, type MediaAsset } from "@/lib/cms/types";
import { TOPIC_ORDER, TOPICS } from "@/data/topics";
import type { ArticleFormat, AudienceCode } from "@/lib/types";

const FORMATS: Array<ArticleFormat | ""> = ["", "Expert Talk", "Classroom Case", "Explainer", "The Big Idea", "Reading List"];
const AUDIENCES: Array<[AudienceCode, string]> = [
  ["P", "For Parents"],
  ["T", "For Teachers"],
  ["L", "For School Leaders"],
  ["E", "For Everyone"],
];

function toIstInput(iso?: string | null) {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const pick = (type: string) => parts.find((part) => part.type === type)?.value || "";
  const hour = pick("hour") === "24" ? "00" : pick("hour");
  return `${pick("year")}-${pick("month")}-${pick("day")}T${hour}:${pick("minute")}`;
}

function fromIstInput(value: string) {
  if (!value) return null;
  const date = new Date(`${value}:00+05:30`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function ArticleTable({ articles }: { articles: CmsArticle[] }) {
  const [status, setStatus] = useState<string>("All");
  const rows = articles.filter((article) => status === "All" || article.status === status);
  return (
    <div>
      <AdminHeader
        title="Articles"
        action={
          <Link href="/admin/articles/new" className="btn-primary">
            New article
          </Link>
        }
      />
      <div className="flex flex-wrap gap-2 mb-4">
        {["All", ...ARTICLE_STATUSES].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={`px-3 min-h-9 text-sm border ${
              status === item ? "bg-[#191919] text-white border-[#191919]" : "bg-white border-[var(--line)]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto bg-white border border-[var(--line)]">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Headline</th>
              <th>Status</th>
              <th>Topic</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((article) => (
              <tr key={article.id}>
                <td>
                  <Link href={`/admin/articles/${article.id}`} className="font-medium hover:underline">
                    {article.t}
                  </Link>
                  <div className="text-xs text-[var(--mute)]">{article.by}</div>
                </td>
                <td>{article.status}</td>
                <td>{TOPICS[article.tp]?.name || article.tp}</td>
                <td className="whitespace-nowrap">{article.updatedAt.slice(0, 10)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4}>No stories in this status.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type SourceRow = { title: string; url: string };
type ReadingRow = { id: string; title: string; note: string; href: string };

export function ArticleEditor({
  article,
  authors,
  media,
}: {
  article: CmsArticle | null;
  authors: Author[];
  media: MediaAsset[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(article?.t || "");
  const [dek, setDek] = useState(article?.d || "");
  const [topic, setTopic] = useState(article?.tp || "teaching-learning");
  const [sub, setSub] = useState(article?.sub || "");
  const [audience, setAudience] = useState<AudienceCode>(article?.au || "E");
  const [format, setFormat] = useState<ArticleFormat | "">(article?.f || "");
  const [authorId, setAuthorId] = useState(article?.authorId || authors[0]?.id || "");
  const [by, setBy] = useState(article?.by || "");
  const [date, setDate] = useState(article?.dt || new Date().toISOString().slice(0, 10));
  const [minutes, setMinutes] = useState(String(article?.m || 6));
  const [image, setImage] = useState(article?.img || "screens");
  const [status, setStatus] = useState<ArticleStatus>(article?.status || "Draft");
  const [scheduled, setScheduled] = useState(toIstInput(article?.scheduledAt));
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription || "");
  const [brief, setBrief] = useState<[string, string, string]>([
    article?.inBrief?.[0] || "",
    article?.inBrief?.[1] || "",
    article?.inBrief?.[2] || "",
  ]);
  const [means, setMeans] = useState({
    parents: (article?.whatThisMeans?.parents || []).join("\n"),
    teachers: (article?.whatThisMeans?.teachers || []).join("\n"),
    leaders: (article?.whatThisMeans?.leaders || []).join("\n"),
  });
  const [sources, setSources] = useState<SourceRow[]>(article?.sources?.length ? article.sources : [{ title: "", url: "" }]);
  const [body, setBody] = useState(article?.bodyHtml || "");
  const [reading, setReading] = useState<ReadingRow[]>(
    (article?.readingListItems || []).map((item) => ({
      id: item.id,
      title: item.title,
      note: item.note || "",
      href: item.href || "",
    })),
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!article?.id) return;
    let stop = false;
    const ping = () => {
      adminSend("/api/admin/articles/lock", "POST", { id: article.id })
        .then((data) => {
          if (!stop && data.warning) setWarning(String(data.warning));
        })
        .catch(() => undefined);
    };
    ping();
    const timer = window.setInterval(ping, 60_000);
    const release = () => {
      fetch("/api/admin/articles/lock", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: article.id }),
        keepalive: true,
      }).catch(() => undefined);
    };
    window.addEventListener("pagehide", release);
    return () => {
      stop = true;
      window.clearInterval(timer);
      window.removeEventListener("pagehide", release);
      release();
    };
  }, [article?.id]);

  const payload = useMemo(
    () => ({
      id: article?.id,
      t: title,
      d: dek,
      tp: topic,
      sub,
      au: audience,
      f: format,
      authorId,
      by: by || authors.find((author) => author.id === authorId)?.name || "",
      dt: date,
      m: Number(minutes) || 5,
      img: image,
      status,
      scheduledAt: fromIstInput(scheduled),
      seoTitle,
      seoDescription,
      inBrief: brief,
      whatThisMeans: {
        parents: means.parents.split("\n").map((line) => line.trim()).filter(Boolean),
        teachers: means.teachers.split("\n").map((line) => line.trim()).filter(Boolean),
        leaders: means.leaders.split("\n").map((line) => line.trim()).filter(Boolean),
      },
      sources,
      bodyHtml: body,
      readingListItems: reading.filter((item) => item.title.trim()),
    }),
    [article?.id, title, dek, topic, sub, audience, format, authorId, by, authors, date, minutes, image, status, scheduled, seoTitle, seoDescription, brief, means, sources, body, reading],
  );

  async function save(nextStatus?: ArticleStatus, takeover = false) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const bodyPayload = { ...payload, status: nextStatus || status, takeover };
      const data = article
        ? await adminSend("/api/admin/articles", "PATCH", bodyPayload)
        : await adminSend("/api/admin/articles", "POST", bodyPayload);
      const saved = data.article as CmsArticle;
      setMessage(data.warning ? String(data.warning) : "Saved.");
      if (!article) router.push(`/admin/articles/${saved.id}`);
      else router.refresh();
    } catch (err) {
      const statusCode = (err as { status?: number }).status;
      if (statusCode === 409 && !takeover) {
        setWarning(err instanceof Error ? err.message : "Someone else is editing.");
        setError("Not saved. Use Save anyway if you mean to overwrite.");
      } else {
        setError(err instanceof Error ? err.message : "Save failed.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      <AdminHeader
        title={article ? "Edit article" : "New article"}
        action={
          article ? (
            <a className="btn-ghost" href={`/preview/${article.previewToken}`} target="_blank" rel="noreferrer">
              Preview
            </a>
          ) : null
        }
      />
      {warning && (
        <p className="m-0 bg-[#fff6dd] border border-[#e6d39a] px-3 py-2 text-sm" role="status">
          {warning}
        </p>
      )}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
        <div className="bg-white border border-[var(--line)] p-5 grid gap-4">
          <label className={labelClass}>
            Headline
            <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className={labelClass}>
            Standfirst
            <textarea className={`${inputClass} min-h-24`} value={dek} onChange={(event) => setDek(event.target.value)} />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className={labelClass}>
              Topic
              <select className={inputClass} value={topic} onChange={(event) => setTopic(event.target.value)}>
                {TOPIC_ORDER.map((slug) => (
                  <option key={slug} value={slug}>
                    {TOPICS[slug].name}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Subtopic
              <input className={inputClass} value={sub} onChange={(event) => setSub(event.target.value)} />
            </label>
            <label className={labelClass}>
              Audience
              <select className={inputClass} value={audience} onChange={(event) => setAudience(event.target.value as AudienceCode)}>
                {AUDIENCES.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Format
              <select className={inputClass} value={format} onChange={(event) => setFormat(event.target.value as ArticleFormat | "")}>
                {FORMATS.map((item) => (
                  <option key={item || "none"} value={item}>
                    {item || "Standard"}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Author
              <select
                className={inputClass}
                value={authorId}
                onChange={(event) => {
                  setAuthorId(event.target.value);
                  const author = authors.find((item) => item.id === event.target.value);
                  if (author) setBy(author.name);
                }}
              >
                <option value="">Custom byline</option>
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Byline
              <input className={inputClass} value={by} onChange={(event) => setBy(event.target.value)} />
            </label>
            <label className={labelClass}>
              Publish date
              <input type="date" className={inputClass} value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
            <label className={labelClass}>
              Minutes
              <input className={inputClass} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
            </label>
          </div>
          <label className={labelClass}>
            Image seed or URL
            <input className={inputClass} value={image} onChange={(event) => setImage(event.target.value)} />
          </label>
          {media.length > 0 && (
            <label className={labelClass}>
              Insert from media library
              <select
                className={inputClass}
                defaultValue=""
                onChange={(event) => {
                  const asset = media.find((item) => item.id === event.target.value);
                  if (!asset) return;
                  setBody(
                    (current) =>
                      `${current}\n<figure><img src="${asset.url}" alt="${asset.alt}" /><figcaption>${asset.caption}${asset.credit ? ` ${asset.credit}` : ""}</figcaption></figure>\n`,
                  );
                }}
              >
                <option value="">Choose an image</option>
                {media.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.alt || asset.url}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className={labelClass}>
            Body HTML
            <textarea className={`${inputClass} min-h-64 font-mono text-[13px]`} value={body} onChange={(event) => setBody(event.target.value)} />
          </label>
          <div className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-0 text-base font-semibold">In Brief</h2>
              <button
                type="button"
                className="btn-ghost"
                onClick={async () => {
                  setError("");
                  try {
                    const data = await adminSend("/api/admin/ai-draft", "POST", { title, dek, bodyHtml: body });
                    const draft = data.draft as { inBrief: string[]; whatThisMeans: { parents: string[]; teachers: string[]; leaders: string[] } };
                    setBrief([draft.inBrief[0] || "", draft.inBrief[1] || "", draft.inBrief[2] || ""]);
                    setMeans({
                      parents: draft.whatThisMeans.parents.join("\n"),
                      teachers: draft.whatThisMeans.teachers.join("\n"),
                      leaders: draft.whatThisMeans.leaders.join("\n"),
                    });
                    setMessage("Draft added. Review it before you publish.");
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "AI draft failed.");
                  }
                }}
              >
                AI draft
              </button>
            </div>
            {(["The worry", "What the research says", "What to do"] as const).map((label, index) => (
              <label key={label} className={labelClass}>
                {label}
                <textarea
                  className={`${inputClass} min-h-20`}
                  value={brief[index]}
                  onChange={(event) =>
                    setBrief((current) => {
                      const next = [...current] as [string, string, string];
                      next[index] = event.target.value;
                      return next;
                    })
                  }
                />
              </label>
            ))}
          </div>
          <div className="grid gap-3">
            <h2 className="m-0 text-base font-semibold">What this means</h2>
            <p className="m-0 text-xs text-[var(--mute)]">One line per bullet.</p>
            {(
              [
                ["parents", "For parents"],
                ["teachers", "For teachers"],
                ["leaders", "For school leaders"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className={labelClass}>
                {label}
                <textarea
                  className={`${inputClass} min-h-24`}
                  value={means[key]}
                  onChange={(event) => setMeans((current) => ({ ...current, [key]: event.target.value }))}
                />
              </label>
            ))}
          </div>
          <div className="grid gap-3">
            <div className="flex justify-between items-center">
              <h2 className="m-0 text-base font-semibold">Sources</h2>
              <button type="button" className="btn-ghost" onClick={() => setSources((rows) => [...rows, { title: "", url: "" }])}>
                Add source
              </button>
            </div>
            {sources.map((source, index) => (
              <div key={index} className="grid sm:grid-cols-2 gap-2">
                <input
                  className={inputClass}
                  placeholder="Title"
                  value={source.title}
                  onChange={(event) =>
                    setSources((rows) => rows.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)))
                  }
                />
                <input
                  className={inputClass}
                  placeholder="URL"
                  value={source.url}
                  onChange={(event) =>
                    setSources((rows) => rows.map((row, i) => (i === index ? { ...row, url: event.target.value } : row)))
                  }
                />
              </div>
            ))}
          </div>
          {format === "Reading List" && (
            <div className="grid gap-3">
              <div className="flex justify-between items-center">
                <h2 className="m-0 text-base font-semibold">Reading list</h2>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setReading((rows) => [...rows, { id: `item-${rows.length + 1}`, title: "", note: "", href: "" }])}
                >
                  Add item
                </button>
              </div>
              {reading.map((item, index) => (
                <div key={item.id || index} className="grid gap-2 border border-[var(--line)] p-3">
                  <input
                    className={inputClass}
                    placeholder="Title"
                    value={item.title}
                    onChange={(event) =>
                      setReading((rows) => rows.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)))
                    }
                  />
                  <input
                    className={inputClass}
                    placeholder="Note"
                    value={item.note}
                    onChange={(event) =>
                      setReading((rows) => rows.map((row, i) => (i === index ? { ...row, note: event.target.value } : row)))
                    }
                  />
                  <input
                    className={inputClass}
                    placeholder="Link"
                    value={item.href}
                    onChange={(event) =>
                      setReading((rows) => rows.map((row, i) => (i === index ? { ...row, href: event.target.value } : row)))
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        <aside className="bg-white border border-[var(--line)] p-4 grid gap-3 lg:sticky lg:top-4">
          <label className={labelClass}>
            Status
            <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as ArticleStatus)}>
              {ARTICLE_STATUSES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Schedule (IST)
            <input type="datetime-local" className={inputClass} value={scheduled} onChange={(event) => setScheduled(event.target.value)} />
          </label>
          <p className="m-0 text-xs text-[var(--mute)]">
            Times are India Standard Time. A scheduled story goes live after that time, the next time the site checks the queue.
          </p>
          <label className={labelClass}>
            SEO title
            <input className={inputClass} value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} />
          </label>
          <label className={labelClass}>
            SEO description
            <textarea className={`${inputClass} min-h-20`} value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} />
          </label>
          <button type="button" className="btn-primary" disabled={pending} onClick={() => save()}>
            {pending ? "Saving…" : "Save"}
          </button>
          <button type="button" className="btn-ghost" disabled={pending} onClick={() => save("In review")}>
            Send to review
          </button>
          <button type="button" className="btn-ghost" disabled={pending} onClick={() => save("Scheduled")}>
            Schedule
          </button>
          <button type="button" className="btn-ghost" disabled={pending} onClick={() => save(article?.status === "Published" ? "Updated" : "Published")}>
            {article?.status === "Published" || article?.status === "Updated" ? "Publish update" : "Publish"}
          </button>
          <button type="button" className="btn-ghost" disabled={pending} onClick={() => save("Unpublished")}>
            Unpublish
          </button>
          {warning && (
            <button type="button" className="btn-ghost" disabled={pending} onClick={() => save(undefined, true)}>
              Save anyway
            </button>
          )}
          <Notice error={error} message={message} />
          {article && (
            <button
              type="button"
              className="text-sm text-left text-[#9b1c1c]"
              onClick={async () => {
                if (!window.confirm("Delete this article?")) return;
                await adminSend(`/api/admin/articles?id=${article.id}`, "DELETE");
                router.push("/admin/articles");
                router.refresh();
              }}
            >
              Delete
            </button>
          )}
          {article && article.revisions.length > 0 && (
            <div className="border-t border-[var(--line)] pt-3">
              <h2 className="m-0 mb-2 text-sm font-semibold">Revisions</h2>
              <ul className="m-0 p-0 list-none grid gap-2">
                {[...article.revisions].reverse().slice(0, 12).map((revision) => (
                  <li key={revision.id} className="text-xs">
                    <div>{revision.at.replace("T", " ").slice(0, 16)}</div>
                    <div className="text-[var(--mute)]">{revision.editor}</div>
                    <button
                      type="button"
                      className="underline"
                      onClick={async () => {
                        await adminSend("/api/admin/articles/restore", "POST", {
                          id: article.id,
                          revisionId: revision.id,
                        });
                        router.refresh();
                      }}
                    >
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

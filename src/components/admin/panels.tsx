"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminHeader, Notice, adminSend, inputClass, labelClass } from "@/components/admin/ui";
import { type Author, type CmsArticle, type ForumSubmission, type MediaAsset, type NewsletterIssue, type PushCampaign, type SiteChrome } from "@/lib/cms/types";
import type { AdminSettings, HomepageConfig } from "@/lib/cms/types";

function useRefresh() {
  const router = useRouter();
  return () => router.refresh();
}

export function AuthorsAdmin({ authors }: { authors: Author[] }) {
  const refresh = useRefresh();
  const [current, setCurrent] = useState<Author | null>(authors[0] || null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const blank = (): Author => ({ id: "", name: "", slug: "", role: "Contributor", bio: "", photo: "", links: [] });

  async function save() {
    if (!current) return;
    setError("");
    try {
      await adminSend("/api/admin/authors", current.id ? "PATCH" : "POST", current);
      setMessage("Author saved.");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    }
  }

  return (
    <div>
      <AdminHeader
        title="Authors"
        action={
          <button type="button" className="btn-primary" onClick={() => setCurrent(blank())}>
            New author
          </button>
        }
      />
      <div className="grid lg:grid-cols-[240px_minmax(0,1fr)] gap-4">
        <ul className="m-0 p-0 list-none bg-white border border-[var(--line)]">
          {authors.map((author) => (
            <li key={author.id}>
              <button type="button" className="block w-full text-left px-3 py-2 text-sm hover:bg-[var(--soft)]" onClick={() => setCurrent(author)}>
                {author.name}
              </button>
            </li>
          ))}
        </ul>
        {current && (
          <form
            className="bg-white border border-[var(--line)] p-4 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <label className={labelClass}>
              Name
              <input className={inputClass} value={current.name} onChange={(event) => setCurrent({ ...current, name: event.target.value })} />
            </label>
            <label className={labelClass}>
              Slug
              <input className={inputClass} value={current.slug} onChange={(event) => setCurrent({ ...current, slug: event.target.value })} />
            </label>
            <label className={labelClass}>
              Role
              <input className={inputClass} value={current.role} onChange={(event) => setCurrent({ ...current, role: event.target.value })} />
            </label>
            <label className={labelClass}>
              Photo URL
              <input className={inputClass} value={current.photo} onChange={(event) => setCurrent({ ...current, photo: event.target.value })} />
            </label>
            <label className={labelClass}>
              Bio
              <textarea className={`${inputClass} min-h-28`} value={current.bio} onChange={(event) => setCurrent({ ...current, bio: event.target.value })} />
            </label>
            <label className={labelClass}>
              Links (label | url, one per line)
              <textarea
                className={`${inputClass} min-h-24`}
                value={current.links.map((link) => `${link.label} | ${link.url}`).join("\n")}
                onChange={(event) =>
                  setCurrent({
                    ...current,
                    links: event.target.value
                      .split("\n")
                      .map((line) => {
                        const [label, url] = line.split("|");
                        return { label: (label || "").trim(), url: (url || "").trim() };
                      })
                      .filter((link) => link.label || link.url),
                  })
                }
              />
            </label>
            <div className="flex gap-2">
              <button className="btn-primary" type="submit">
                Save
              </button>
              {current.id && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={async () => {
                    await adminSend(`/api/admin/authors?id=${current.id}`, "DELETE");
                    setCurrent(null);
                    refresh();
                  }}
                >
                  Delete
                </button>
              )}
            </div>
            <Notice error={error} message={message} />
          </form>
        )}
      </div>
    </div>
  );
}

export function ForumAdmin({
  posts,
  articles,
}: {
  posts: ForumSubmission[];
  articles: CmsArticle[];
}) {
  const refresh = useRefresh();
  const [error, setError] = useState("");
  const ordered = [...posts].sort((a, b) => Number(a.status !== "pending") - Number(b.status !== "pending"));

  async function update(id: string, patch: Partial<ForumSubmission>) {
    setError("");
    try {
      const data = await adminSend("/api/admin/forum", "PATCH", { id, ...patch });
      const email = data.email as { ok?: boolean; error?: string } | null;
      if (email && email.ok === false) setError(`Saved. Email: ${email.error}`);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  return (
    <div>
      <AdminHeader title="Forum queue" />
      <Notice error={error} />
      <div className="grid gap-4 mt-4">
        {ordered.map((post) => (
          <ForumCard key={post.id} post={post} articles={articles} onSave={update} />
        ))}
        {ordered.length === 0 && <p className="text-sm text-[var(--mute)]">No forum posts yet.</p>}
      </div>
    </div>
  );
}

function ForumCard({
  post,
  articles,
  onSave,
}: {
  post: ForumSubmission;
  articles: CmsArticle[];
  onSave: (id: string, patch: Partial<ForumSubmission>) => Promise<void>;
}) {
  const [answer, setAnswer] = useState(post.answer || "");
  const [related, setRelated] = useState(post.relatedArticleId || "");
  return (
    <article className="bg-white border border-[var(--line)] p-4 grid gap-3">
      <div className="flex flex-wrap gap-2 text-xs uppercase tracking-wide text-[var(--mute)]">
        <span>{post.status}</span>
        <span>{post.type}</span>
        {post.flagged && <span className="text-[#9b1c1c]">Flagged{post.flagReasons?.length ? `: ${post.flagReasons.join(", ")}` : ""}</span>}
      </div>
      <p className="m-0 text-sm">
        <b>{post.firstName || "A reader"}</b> · {post.role} · {post.city} · {post.email || "no email"}
      </p>
      <p className="m-0 whitespace-pre-wrap">{post.text}</p>
      <label className={labelClass}>
        Answer
        <textarea className={`${inputClass} min-h-24`} value={answer} onChange={(event) => setAnswer(event.target.value)} />
      </label>
      <label className={labelClass}>
        Related article
        <select className={inputClass} value={related} onChange={(event) => setRelated(event.target.value)}>
          <option value="">None</option>
          {articles.map((article) => (
            <option key={article.id} value={article.id}>
              {article.t}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={() => onSave(post.id, { status: "published", answer, relatedArticleId: related })}>
          Publish
        </button>
        <button type="button" className="btn-ghost" onClick={() => onSave(post.id, { status: "rejected", answer, relatedArticleId: related })}>
          Reject
        </button>
        <button type="button" className="btn-ghost" onClick={() => onSave(post.id, { answer, relatedArticleId: related, flagged: !post.flagged })}>
          {post.flagged ? "Clear flag" : "Flag"}
        </button>
      </div>
    </article>
  );
}

export function NewsletterAdmin({ issues, articles }: { issues: NewsletterIssue[]; articles: CmsArticle[] }) {
  const refresh = useRefresh();
  const [current, setCurrent] = useState<NewsletterIssue>(
    issues[0] || {
      slug: "",
      month: "",
      title: ["", ""],
      coverImg: "marksbig",
      note: "",
      articleIds: [],
      current: false,
      status: "draft",
      bg: "#191919",
    },
  );
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function save() {
    setError("");
    try {
      await adminSend("/api/admin/newsletter", current.slug ? "PATCH" : "POST", current);
      setNotice("Issue saved.");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    }
  }

  return (
    <div>
      <AdminHeader
        title="Newsletter"
        action={
          <button
            type="button"
            className="btn-primary"
            onClick={() =>
              setCurrent({
                slug: "",
                month: "",
                title: ["", ""],
                coverImg: "marksbig",
                note: "",
                articleIds: [],
                current: false,
                status: "draft",
                bg: "#191919",
              })
            }
          >
            New issue
          </button>
        }
      />
      <div className="grid lg:grid-cols-[220px_minmax(0,1fr)] gap-4">
        <ul className="m-0 p-0 list-none bg-white border border-[var(--line)]">
          {issues.map((issue) => (
            <li key={issue.slug}>
              <button type="button" className="block w-full text-left px-3 py-2 text-sm" onClick={() => setCurrent(issue)}>
                {issue.month} {issue.current ? "· current" : ""}
              </button>
            </li>
          ))}
        </ul>
        <form
          className="bg-white border border-[var(--line)] p-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <label className={labelClass}>
            Month
            <input className={inputClass} value={current.month} onChange={(event) => setCurrent({ ...current, month: event.target.value })} />
          </label>
          <label className={labelClass}>
            Slug
            <input className={inputClass} value={current.slug} onChange={(event) => setCurrent({ ...current, slug: event.target.value })} placeholder="december-2026" />
          </label>
          <label className={labelClass}>
            Title lines
            <input
              className={inputClass}
              value={current.title.join(" | ")}
              onChange={(event) => setCurrent({ ...current, title: event.target.value.split("|").map((part) => part.trim()) })}
            />
          </label>
          <label className={labelClass}>
            Cover image seed
            <input className={inputClass} value={current.coverImg} onChange={(event) => setCurrent({ ...current, coverImg: event.target.value })} />
          </label>
          <label className={labelClass}>
            Background
            <input className={inputClass} value={current.bg || ""} onChange={(event) => setCurrent({ ...current, bg: event.target.value })} />
          </label>
          <label className={labelClass}>
            Editor’s note
            <textarea className={`${inputClass} min-h-24`} value={current.note} onChange={(event) => setCurrent({ ...current, note: event.target.value })} />
          </label>
          <label className={labelClass}>
            Stories, in order
            <select
              multiple
              className={`${inputClass} min-h-40`}
              value={current.articleIds}
              onChange={(event) =>
                setCurrent({
                  ...current,
                  articleIds: [...event.target.selectedOptions].map((option) => option.value),
                })
              }
            >
              {articles.map((article) => (
                <option key={article.id} value={article.id}>
                  {article.t}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Status
            <select
              className={inputClass}
              value={current.status}
              onChange={(event) => setCurrent({ ...current, status: event.target.value as "draft" | "published" })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" type="submit">
              Save
            </button>
            {current.slug && (
              <>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={async () => {
                    await adminSend("/api/admin/newsletter", "POST", { action: "current", slug: current.slug });
                    setNotice("Marked as the current issue.");
                    refresh();
                  }}
                >
                  Mark current
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={async () => {
                    setError("");
                    try {
                      const data = await adminSend("/api/admin/mailchimp/create-campaign", "POST", { slug: current.slug });
                      const id = (data.data as { campaignId?: string } | undefined)?.campaignId;
                      setNotice(id ? `Mailchimp draft ${id} created.` : "Request finished.");
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Mailchimp failed.");
                    }
                  }}
                >
                  Create in Mailchimp
                </button>
                <Link href={`/newsletter/${current.slug}`} className="btn-ghost">
                  Preview
                </Link>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={async () => {
                    await adminSend(`/api/admin/newsletter?slug=${current.slug}`, "DELETE");
                    refresh();
                  }}
                >
                  Delete
                </button>
              </>
            )}
          </div>
          <Notice error={error} message={notice} />
        </form>
      </div>
    </div>
  );
}

export function HomepageAdmin({
  homepage,
  articles,
  forum,
}: {
  homepage: HomepageConfig;
  articles: CmsArticle[];
  forum: ForumSubmission[];
}) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(homepage);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const published = articles.filter((article) => article.status === "Published" || article.status === "Updated");
  const publicForum = forum.filter((post) => post.status === "published");

  function move(id: string, direction: -1 | 1) {
    const order = [...draft.sectionOrder];
    const index = order.indexOf(id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= order.length) return;
    const [item] = order.splice(index, 1);
    order.splice(next, 0, item);
    setDraft({ ...draft, sectionOrder: order });
  }

  return (
    <div>
      <AdminHeader
        title="Homepage"
        action={
          <Link href="/" className="btn-ghost">
            Preview
          </Link>
        }
      />
      <form
        className="bg-white border border-[var(--line)] p-4 grid gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          try {
            await adminSend("/api/admin/homepage", "PATCH", draft);
            setNotice("Homepage saved.");
            refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed.");
          }
        }}
      >
        <PinSelect
          label="Lead stories"
          count={3}
          value={draft.leadIds}
          options={published.map((article) => ({ id: article.id, label: article.t }))}
          onChange={(leadIds) => setDraft({ ...draft, leadIds })}
        />
        <PinSelect
          label="Expert Talks"
          count={3}
          value={draft.expertTalkIds}
          options={published.filter((article) => article.f === "Expert Talk").map((article) => ({ id: article.id, label: article.t }))}
          onChange={(expertTalkIds) => setDraft({ ...draft, expertTalkIds })}
        />
        <PinSelect
          label="Forum picks"
          count={3}
          value={draft.forumPostIds}
          options={publicForum.map((post) => ({ id: post.id, label: post.text.slice(0, 80) }))}
          onChange={(forumPostIds) => setDraft({ ...draft, forumPostIds })}
        />
        <label className={labelClass}>
          Trending window (days)
          <input
            type="number"
            min={1}
            className={inputClass}
            value={draft.trendingDays}
            onChange={(event) => setDraft({ ...draft, trendingDays: Number(event.target.value) })}
          />
        </label>
        <div>
          <h2 className="m-0 mb-2 text-sm font-semibold">Section order</h2>
          <ul className="m-0 p-0 list-none grid gap-2">
            {draft.sectionOrder.map((id) => (
              <li key={id} className="flex items-center gap-2 text-sm">
                <label className="flex items-center gap-2 flex-1">
                  <input
                    type="checkbox"
                    checked={!draft.hiddenSections.includes(id)}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        hiddenSections: event.target.checked
                          ? draft.hiddenSections.filter((item) => item !== id)
                          : [...draft.hiddenSections, id],
                      })
                    }
                  />
                  {id}
                </label>
                <button type="button" className="btn-ghost" onClick={() => move(id, -1)}>
                  Up
                </button>
                <button type="button" className="btn-ghost" onClick={() => move(id, 1)}>
                  Down
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" type="submit">
            Save
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              setError("");
              try {
                const data = await adminSend("/api/admin/trending/refresh", "POST");
                setNotice(
                  Array.isArray(data.trendingIds)
                    ? `Trending updated (${(data.trendingIds as string[]).length} stories).`
                    : "Trending refresh finished.",
                );
                refresh();
              } catch (err) {
                setError(err instanceof Error ? err.message : "Refresh failed.");
              }
            }}
          >
            Refresh trending
          </button>
        </div>
        <Notice error={error} message={notice} />
      </form>
    </div>
  );
}

function PinSelect({
  label,
  count,
  value,
  options,
  onChange,
}: {
  label: string;
  count: number;
  value: string[];
  options: { id: string; label: string }[];
  onChange: (ids: string[]) => void;
}) {
  const slots = Array.from({ length: count }, (_, index) => value[index] || "");
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{label}</legend>
      {slots.map((selected, index) => (
        <select
          key={index}
          className={inputClass}
          value={selected}
          onChange={(event) => {
            const next = [...slots];
            next[index] = event.target.value;
            onChange(next.filter(Boolean));
          }}
        >
          <option value="">None</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      ))}
    </fieldset>
  );
}

export function MediaAdmin({ media }: { media: MediaAsset[] }) {
  const refresh = useRefresh();
  const [asset, setAsset] = useState<Partial<MediaAsset>>({ url: "", alt: "", caption: "", credit: "", focusX: 50, focusY: 50 });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div>
      <AdminHeader title="Media library" />
      <form
        className="bg-white border border-[var(--line)] p-4 grid gap-3 mb-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          try {
            if (file && !asset.id) {
              const body = new FormData();
              body.set("file", file);
              body.set("alt", asset.alt || "");
              body.set("caption", asset.caption || "");
              body.set("credit", asset.credit || "");
              body.set("focusX", String(asset.focusX ?? 50));
              body.set("focusY", String(asset.focusY ?? 50));
              const response = await fetch("/api/admin/media/upload", { method: "POST", body });
              const data = (await response.json()) as { ok?: boolean; error?: string };
              if (!response.ok || !data.ok) throw new Error(data.error || "Upload failed.");
            } else {
              await adminSend("/api/admin/media", asset.id ? "PATCH" : "POST", asset);
            }
            setMessage(file ? "Uploaded." : "Saved.");
            setFile(null);
            setAsset({ url: "", alt: "", caption: "", credit: "", focusX: 50, focusY: 50 });
            refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed.");
          }
        }}
      >
        <label className={labelClass}>
          Upload image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className={inputClass}
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
        </label>
        <label className={labelClass}>
          Or image URL
          <input className={inputClass} value={asset.url || ""} onChange={(event) => setAsset({ ...asset, url: event.target.value })} />
        </label>
        <label className={labelClass}>
          Alt text
          <input className={inputClass} value={asset.alt || ""} onChange={(event) => setAsset({ ...asset, alt: event.target.value })} />
        </label>
        <label className={labelClass}>
          Caption
          <input className={inputClass} value={asset.caption || ""} onChange={(event) => setAsset({ ...asset, caption: event.target.value })} />
        </label>
        <label className={labelClass}>
          Credit
          <input className={inputClass} value={asset.credit || ""} onChange={(event) => setAsset({ ...asset, credit: event.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>
            Focus X
            <input type="number" min={0} max={100} className={inputClass} value={asset.focusX ?? 50} onChange={(event) => setAsset({ ...asset, focusX: Number(event.target.value) })} />
          </label>
          <label className={labelClass}>
            Focus Y
            <input type="number" min={0} max={100} className={inputClass} value={asset.focusY ?? 50} onChange={(event) => setAsset({ ...asset, focusY: Number(event.target.value) })} />
          </label>
        </div>
        <button className="btn-primary justify-self-start" type="submit">
          {asset.id ? "Update" : "Add"}
        </button>
        <Notice error={error} message={message} />
      </form>
      <ul className="m-0 p-0 list-none grid gap-3">
        {media.map((item) => (
          <li key={item.id} className="bg-white border border-[var(--line)] p-3 flex gap-3 items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt="" className="w-24 h-16 object-cover bg-[var(--soft)]" style={{ objectPosition: `${item.focusX}% ${item.focusY}%` }} />
            <div className="text-sm">
              <div className="font-medium">{item.alt}</div>
              <div className="text-[var(--mute)]">{item.caption} {item.credit}</div>
              <button type="button" className="underline mr-3" onClick={() => setAsset(item)}>
                Edit
              </button>
              <button
                type="button"
                className="underline"
                onClick={async () => {
                  await adminSend(`/api/admin/media?id=${item.id}`, "DELETE");
                  refresh();
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChromeAdmin({ chrome }: { chrome: SiteChrome }) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(chrome);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      className="grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        try {
          await adminSend("/api/admin/chrome", "PATCH", draft);
          setMessage("Navigation and footer saved.");
          refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Save failed.");
        }
      }}
    >
      <AdminHeader title="Navigation and footer" />
      <section className="bg-white border border-[var(--line)] p-4 grid gap-2">
        <h2 className="m-0 text-base font-semibold">Main nav</h2>
        {draft.navItems.map((item, index) => (
          <div key={index} className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
            <input className={inputClass} value={item.label} onChange={(event) => setDraft({ ...draft, navItems: draft.navItems.map((row, i) => (i === index ? { ...row, label: event.target.value } : row)) })} />
            <input className={inputClass} value={item.href} onChange={(event) => setDraft({ ...draft, navItems: draft.navItems.map((row, i) => (i === index ? { ...row, href: event.target.value } : row)) })} />
            <button type="button" className="btn-ghost" onClick={() => setDraft({ ...draft, navItems: draft.navItems.filter((_, i) => i !== index) })}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn-ghost justify-self-start" onClick={() => setDraft({ ...draft, navItems: [...draft.navItems, { href: "/", label: "New", key: "new" }] })}>
          Add nav item
        </button>
      </section>
      {draft.footerColumns.map((column, columnIndex) => (
        <section key={columnIndex} className="bg-white border border-[var(--line)] p-4 grid gap-2">
          <input className={inputClass} value={column.title} onChange={(event) => setDraft({ ...draft, footerColumns: draft.footerColumns.map((col, i) => (i === columnIndex ? { ...col, title: event.target.value } : col)) })} />
          {column.links.map((link, linkIndex) => (
            <div key={linkIndex} className="grid sm:grid-cols-2 gap-2">
              <input
                className={inputClass}
                value={link.label}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    footerColumns: draft.footerColumns.map((col, i) =>
                      i === columnIndex
                        ? { ...col, links: col.links.map((row, j) => (j === linkIndex ? { ...row, label: event.target.value } : row)) }
                        : col,
                    ),
                  })
                }
              />
              <input
                className={inputClass}
                value={link.href}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    footerColumns: draft.footerColumns.map((col, i) =>
                      i === columnIndex
                        ? { ...col, links: col.links.map((row, j) => (j === linkIndex ? { ...row, href: event.target.value } : row)) }
                        : col,
                    ),
                  })
                }
              />
            </div>
          ))}
          <button
            type="button"
            className="btn-ghost justify-self-start"
            onClick={() =>
              setDraft({
                ...draft,
                footerColumns: draft.footerColumns.map((col, i) =>
                  i === columnIndex ? { ...col, links: [...col.links, { label: "New", href: "/" }] } : col,
                ),
              })
            }
          >
            Add link
          </button>
        </section>
      ))}
      <section className="bg-white border border-[var(--line)] p-4 grid gap-2">
        <h2 className="m-0 text-base font-semibold">Legal links</h2>
        {draft.legalLinks.map((link, index) => (
          <div key={index} className="grid sm:grid-cols-2 gap-2">
            <input className={inputClass} value={link.label} onChange={(event) => setDraft({ ...draft, legalLinks: draft.legalLinks.map((row, i) => (i === index ? { ...row, label: event.target.value } : row)) })} />
            <input className={inputClass} value={link.href} onChange={(event) => setDraft({ ...draft, legalLinks: draft.legalLinks.map((row, i) => (i === index ? { ...row, href: event.target.value } : row)) })} />
          </div>
        ))}
      </section>
      <button className="btn-primary justify-self-start" type="submit">
        Save
      </button>
      <Notice error={error} message={message} />
    </form>
  );
}

export function NotificationsAdmin({ pushes }: { pushes: PushCampaign[] }) {
  const refresh = useRefresh();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <div>
      <AdminHeader title="Notifications" />
      <form
        className="bg-white border border-[var(--line)] p-4 grid gap-3 mb-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          try {
            await adminSend("/api/admin/push/send", "POST", { title, body, url });
            setMessage("Sent.");
            setTitle("");
            setBody("");
            setUrl("");
            refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Send failed.");
          }
        }}
      >
        <label className={labelClass}>
          Title
          <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className={labelClass}>
          Message
          <textarea className={`${inputClass} min-h-24`} value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        <label className={labelClass}>
          Link
          <input className={inputClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="/articles/…" />
        </label>
        <button className="btn-primary justify-self-start" type="submit">
          Send push
        </button>
        <Notice error={error} message={message} />
      </form>
      <ul className="m-0 p-0 list-none grid gap-2">
        {pushes.map((push) => (
          <li key={push.id} className="bg-white border border-[var(--line)] p-3 text-sm">
            <b>{push.title}</b> · {push.status}
            {push.error ? ` · ${push.error}` : ""}
            <div className="text-[var(--mute)]">{push.body}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SettingsAdmin({ settings }: { settings: AdminSettings }) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      className="bg-white border border-[var(--line)] p-4 grid gap-4 max-w-xl"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        try {
          await adminSend("/api/admin/settings", "PATCH", draft);
          setMessage("Settings saved.");
          refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Save failed.");
        }
      }}
    >
      <AdminHeader title="Settings" />
      <label className={labelClass}>
        Forum digest
        <select
          className={inputClass}
          value={draft.forumDigest}
          onChange={(event) => setDraft({ ...draft, forumDigest: event.target.value as "instant" | "daily" })}
        >
          <option value="instant">Instant email to the admin address</option>
          <option value="daily">Daily — hold posts in the queue</option>
        </select>
      </label>
      <label className={labelClass}>
        Trending range (days)
        <input
          type="number"
          min={1}
          className={inputClass}
          value={draft.trendingDays}
          onChange={(event) => setDraft({ ...draft, trendingDays: Number(event.target.value) })}
        />
      </label>
      <p className="m-0 text-sm text-[var(--mute)]">
        Instant sends a note to ADMIN_EMAIL when a Forum post arrives, if email is configured. Daily keeps posts in this queue for editors to clear.
      </p>
      <button className="btn-primary justify-self-start" type="submit">
        Save
      </button>
      <Notice error={error} message={message} />
    </form>
  );
}

import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSession } from "@/lib/admin-auth";
import { getStore } from "@/lib/cms/store";

export const instant = false;

export default async function AdminHomePage() {
  const session = await getSession().catch(() => null);
  if (!session) return <LoginForm />;
  const store = await getStore();
  const drafts = store.articles.filter((article) => article.status === "Draft").length;
  const review = store.articles.filter((article) => article.status === "In review").length;
  const pending = store.forum.filter((post) => post.status === "pending").length;
  const published = store.articles.filter(
    (article) => article.status === "Published" || article.status === "Updated",
  ).length;
  const cards = [
    ["Drafts", drafts, "/admin/articles"],
    ["In review", review, "/admin/articles"],
    ["Pending forum", pending, "/admin/forum"],
    ["Published", published, "/admin/articles"],
    ["Subscribers", store.subscribers.length, "/admin/newsletter"],
  ] as const;

  return (
    <div>
      <h1 className="text-[26px] font-semibold m-0 mb-6">Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map(([label, count, href]) => (
          <Link key={label} href={href} className="bg-white border border-[var(--line)] p-4 hover:border-[var(--ink)]">
            <div className="text-3xl font-semibold">{count}</div>
            <div className="text-sm text-[var(--mute)]">{label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

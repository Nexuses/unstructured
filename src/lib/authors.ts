import fs from "node:fs";
import path from "node:path";
import { getAllArticles, slugifyByName, topicHref, topicName } from "@/lib/content";

export type AuthorLink = { label: string; href: string };

export type Author = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo?: string;
  links: AuthorLink[];
};

type CmsAuthor = {
  name?: string;
  slug?: string;
  role?: string;
  title?: string;
  bio?: string;
  photo?: string;
  image?: string;
  links?: { label?: string; href?: string; url?: string }[];
};

const PORTRAITS: Record<string, string> = {
  "nandini-rao":
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&h=400&q=80",
  "kavita-menon":
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=400&q=80",
  "rohan-sethi":
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80",
  "aditi-kulkarni":
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=80",
  "farah-siddiqui":
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&h=400&q=80",
  "vikram-bhatia":
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80",
  "anil-varghese":
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400&q=80",
};

const PROFILES: Record<string, { role: string; bio: string }> = {
  "Nandini Rao": {
    role: "Contributing editor, technology and learning",
    bio: "Nandini Rao writes about screens, devices and the rules families and schools can actually keep. She spent a decade as a teacher in Bengaluru before editing classroom research for a general reader.",
  },
  "Kavita Menon": {
    role: "Teacher and classroom correspondent",
    bio: "Kavita Menon teaches in a large primary school and writes about the moves that still work when the class has more children than chairs. Her pieces start from a lesson she has tried, not from a model she has only read about.",
  },
  "Rohan Sethi": {
    role: "School leadership correspondent",
    bio: "Rohan Sethi writes for principals and academic heads who are changing a school without losing the staff. He is interested in observation, time to plan, and the meetings that decide whether a new idea survives Monday.",
  },
  "Aditi Kulkarni": {
    role: "Correspondent, student well-being",
    bio: "Aditi Kulkarni writes about pressure, sleep, confidence and the sentences adults use with children in hard weeks. She works from interviews with parents, counsellors and teenagers, and from the research those conversations point to.",
  },
  "Farah Siddiqui": {
    role: "Literacy correspondent",
    bio: "Farah Siddiqui writes about reading: how children learn it, how every subject depends on it, and what teachers can do in the time a period actually allows. She previously trained early-grade teachers.",
  },
  "Vikram Bhatia": {
    role: "Policy correspondent",
    bio: "Vikram Bhatia reads education policy for people who have to turn it into a timetable. He focuses on NEP 2020, assessment and the gap between a circular and a classroom.",
  },
  "Anil Varghese": {
    role: "Correspondent, assessment",
    bio: "Anil Varghese writes about marks, report cards and the checks teachers make on an ordinary day. He is less interested in a new grade scale than in what a family can do with the information they already have.",
  },
  "Interview by Unstructured Editors": {
    role: "Interviews desk",
    bio: "Expert Talks are edited interviews. The Unstructured desk prepares the questions, checks the claims against the research the guest cites, and cuts the transcript into a piece a non-specialist can finish.",
  },
  "Unstructured Cases Desk": {
    role: "Classroom cases",
    bio: "The Cases Desk reconstructs a decision a real school had to make — a phone rule, a report card, a new programme — and writes it so another school can see the tradeoffs. Names and identifying details are changed.",
  },
  "Unstructured Editors": {
    role: "Editorial desk",
    bio: "The editors commission, fact-check and publish Unstructured. Reading lists, explainers and the monthly newsletter come through this desk. A human editor reads every piece, including anything drafted with software, before it goes live.",
  },
};

const FOUNDATION: AuthorLink = {
  label: "Sampark Foundation",
  href: "https://www.samparkfoundation.org/",
};

function seedAuthors(): Author[] {
  const names = [...new Set(getAllArticles().map((article) => article.by.trim()))];
  return names.map((name) => {
    const slug = slugifyByName(name);
    const profile = PROFILES[name];
    const topics = [
      ...new Set(
        getAllArticles()
          .filter((article) => article.by.trim() === name)
          .map((article) => article.tp),
      ),
    ];
    return {
      slug,
      name,
      role: profile?.role || "Contributor",
      bio:
        profile?.bio ||
        `${name} writes for Unstructured on education research for Indian parents, teachers and school leaders.`,
      photo: PORTRAITS[slug],
      links: [
        FOUNDATION,
        ...topics.slice(0, 2).map((slug) => ({
          label: topicName(slug),
          href: topicHref(slug),
        })),
      ],
    };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function asAuthorList(value: unknown): CmsAuthor[] | null {
  if (Array.isArray(value)) return value.filter(isRecord) as CmsAuthor[];
  if (!isRecord(value)) return null;
  for (const key of ["authors", "items", "data"]) {
    if (Array.isArray(value[key])) return (value[key] as unknown[]).filter(isRecord) as CmsAuthor[];
  }
  return null;
}

function collectJson(dir: string, into: string[], depth: number) {
  if (depth > 2 || !fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectJson(full, into, depth + 1);
    else if (entry.isFile() && /author/i.test(entry.name) && entry.name.endsWith(".json")) {
      into.push(full);
    }
  }
}

/** Authors published by the admin CMS, when that store is on disk. */
function loadCmsAuthors(): CmsAuthor[] | null {
  if (typeof window !== "undefined") return null;
  const files: string[] = [];
  collectJson(path.join(process.cwd(), "src/lib/cms"), files, 0);
  const dataFile = path.join(process.cwd(), "data/cms/authors.json");
  if (fs.existsSync(dataFile)) files.push(dataFile);
  const found: CmsAuthor[] = [];
  for (const file of files) {
    try {
      const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
      const list = asAuthorList(parsed);
      if (list?.length) found.push(...list);
    } catch {
      /* ignore unreadable CMS files */
    }
  }
  return found.length ? found : null;
}

function filled(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

function mergeAuthors(seed: Author[], cms: CmsAuthor[] | null): Author[] {
  const bySlug = new Map(seed.map((author) => [author.slug, author]));
  if (!cms?.length) return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
  for (const record of cms) {
    const name = record.name?.trim();
    if (!name) continue;
    const slug = (record.slug && slugifyByName(record.slug)) || slugifyByName(name);
    const prev = bySlug.get(slug) || bySlug.get(slugifyByName(name));
    const links = (record.links || [])
      .map((link) => ({
        label: link.label?.trim() || "",
        href: (link.href || link.url || "").trim(),
      }))
      .filter((link) => link.label && link.href);
    const cmsRole = filled(record.role || record.title);
    const genericRole = cmsRole === "Contributor" || cmsRole === "Editorial team";
    bySlug.set(slug, {
      slug,
      name,
      role: (cmsRole && !genericRole ? cmsRole : prev?.role) || cmsRole || "Contributor",
      bio: filled(record.bio) || prev?.bio || "",
      photo: filled(record.photo) || filled(record.image) || prev?.photo,
      links: links.length ? links : prev?.links || [FOUNDATION],
    });
    if (prev && prev.slug !== slug) bySlug.delete(prev.slug);
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getAuthors(): Author[] {
  return mergeAuthors(seedAuthors(), loadCmsAuthors());
}

export function getAuthor(slug: string): Author | undefined {
  const authors = getAuthors();
  return (
    authors.find((author) => author.slug === slug) ||
    authors.find((author) => slugifyByName(author.name) === slug)
  );
}

export { slugifyByName };

import { NAV_ITEMS } from "@/data/topics";
import type { ChromeColumn, ChromeLink, NavItemConfig } from "@/lib/cms/types";

export const DEFAULT_NAV: NavItemConfig[] = NAV_ITEMS.map((item) => ({
  href: item.href,
  label: item.label,
  key: item.key,
  accent: "accent" in item ? Boolean(item.accent) : false,
}));

export const DEFAULT_FOOTER_COLUMNS: ChromeColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "My Library", href: "/my-library" },
      { label: "The Latest", href: "/latest" },
      { label: "All Topics", href: "/topics" },
      { label: "Expert Talks", href: "/expert-talks" },
      { label: "Classroom Cases", href: "/classroom-cases" },
      { label: "Newsletter", href: "/newsletter" },
      { label: "Reading Lists", href: "/reading-lists" },
      { label: "The Forum", href: "/the-forum" },
    ],
  },
  {
    title: "For",
    links: [
      { label: "Parents", href: "/for-parents" },
      { label: "Teachers", href: "/for-teachers" },
      { label: "School Leaders", href: "/for-leaders" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Write for Unstructured", href: "/write-for-us" },
      { label: "Contact Us", href: "/contact" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Library", href: "/my-library" },
      { label: "Topic Feeds", href: "/account/topic-feeds" },
      { label: "Account Settings", href: "/account/settings" },
      { label: "Email Preferences", href: "/account/email-preferences" },
      { label: "Help Center", href: "/help" },
    ],
  },
  {
    title: "Follow",
    links: [
      { label: "LinkedIn", href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "#" },
      { label: "Instagram", href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "#" },
      { label: "X", href: process.env.NEXT_PUBLIC_SOCIAL_X || "#" },
      { label: "Facebook", href: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || "#" },
      { label: "YouTube", href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "#" },
      { label: "WhatsApp Channel", href: process.env.NEXT_PUBLIC_SOCIAL_WHATSAPP || "#" },
    ],
  },
];

export const DEFAULT_LEGAL: ChromeLink[] = [
  {
    label: "About Sampark Foundation",
    href: process.env.NEXT_PUBLIC_SAMPARK_URL || "https://www.samparkfoundation.org",
  },
  { label: "Careers", href: process.env.NEXT_PUBLIC_CAREERS_URL || "#" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Cookie Policy", href: "/cookies" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Copyright Information", href: "/copyright" },
];

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { getInstalledSnapshot } from "@/lib/public-snapshot-state";

const COPYRIGHT_YEAR = 2026;

const FALLBACK_COLUMNS = [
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

const FALLBACK_LEGAL = [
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

export function SiteFooter() {
  const chrome = getInstalledSnapshot()?.chrome;
  const columns = chrome?.footerColumns?.length ? chrome.footerColumns : FALLBACK_COLUMNS;
  const legal = chrome?.legalLinks?.length ? chrome.legalLinks : FALLBACK_LEGAL;

  return (
    <footer className="bg-[#191919] text-[#f2f2f2] pt-14 pb-10 text-sm [--lk:#fff] [--lb:#1A8917] [--lt:#a8a8a8]">
      <div className="wrap">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-6">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-sans font-medium text-[13px] m-0 mb-3 text-white">
                {col.title}
              </h4>
              {col.links.map((link) => (
                <Link
                  key={`${col.title}-${link.label}-${link.href}`}
                  href={link.href}
                  className="block py-[5px] text-[#a8a8a8] hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-[#333] mt-12 pt-5">
          {legal.map((link) => (
            <Link
              key={`${link.label}-${link.href}`}
              href={link.href}
              className="text-[#757575] hover:text-white py-1 text-[13px] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-5 mt-8 text-[#757575]">
          <Logo variant="footer" href="/" />
          <p className="m-0 max-w-[44ch] text-[13px] leading-relaxed">
            Unstructured is an initiative of Sampark Foundation. © {COPYRIGHT_YEAR} Sampark
            Foundation.
          </p>
        </div>
      </div>
    </footer>
  );
}

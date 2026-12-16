import type { Metadata } from "next";
import {
  Source_Sans_3,
  Source_Serif_4,
  Noto_Serif_Devanagari,
} from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import "@/lib/cms/store";
import { getInstalledSnapshot } from "@/lib/public-snapshot-state";
import "./globals.css";

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

const deva = Noto_Serif_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: {
    default: "Unstructured",
    template: "%s · Unstructured",
  },
  description:
    "Actionable insights from education research, in plain language for Indian parents, teachers, and school leaders. A Sampark Foundation initiative.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const snapshot = getInstalledSnapshot();
  const chartbeatUid = process.env.NEXT_PUBLIC_CHARTBEAT_UID;
  const chartbeatDomain = process.env.NEXT_PUBLIC_CHARTBEAT_DOMAIN;
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${deva.variable} h-full`}
    >
      <body className="min-h-full flex flex-col antialiased">
        <SiteShell snapshot={snapshot}>{children}</SiteShell>
        {chartbeatUid && chartbeatDomain ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function(){
                  var _sf_async_config = window._sf_async_config = (window._sf_async_config || {});
                  _sf_async_config.uid = ${JSON.stringify(chartbeatUid)};
                  _sf_async_config.domain = ${JSON.stringify(chartbeatDomain)};
                  _sf_async_config.useCanonical = true;
                  function loadChartbeat() {
                    var e = document.createElement('script');
                    var n = document.getElementsByTagName('script')[0];
                    e.type = 'text/javascript';
                    e.async = true;
                    e.src = '//static.chartbeat.com/js/chartbeat.js';
                    n.parentNode.insertBefore(e, n);
                  }
                  loadChartbeat();
                })();
              `,
            }}
          />
        ) : null}
      </body>
    </html>
  );
}

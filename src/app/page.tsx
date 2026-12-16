import {
  ExpertTalksSection,
  ForumSection,
  LatestSection,
  LeadStories,
  NewsletterSection,
  TopicsSection,
  TrendingSection,
} from "@/components/home/HomeSections";
import { getHomeSectionOrder } from "@/lib/content";

const SECTIONS: Record<string, () => React.ReactNode> = {
  lead: LeadStories,
  latest: LatestSection,
  trending: TrendingSection,
  forum: ForumSection,
  expert: ExpertTalksSection,
  newsletter: NewsletterSection,
  topics: TopicsSection,
};

export default function HomePage() {
  const order = getHomeSectionOrder();
  return (
    <>
      {order.map((id) => {
        const Section = SECTIONS[id];
        if (!Section) return null;
        return <Section key={id} />;
      })}
    </>
  );
}

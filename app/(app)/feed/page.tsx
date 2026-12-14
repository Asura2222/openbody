import { FeedGrid } from "@/components/feed-grid";
import { SectionHeading } from "@/components/section-heading";

export default function FeedPage() {
  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <SectionHeading
        eyebrow="Feed"
        title="Prompts that actually use your data."
        description="Copy one into ChatGPT or Claude. Or make it a routine that runs on its own."
      />
      <FeedGrid />
    </div>
  );
}

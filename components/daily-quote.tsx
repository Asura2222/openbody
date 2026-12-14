import { Icon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { quoteForDay } from "@/lib/quotes";

export function DailyQuoteCard({ timezone }: { timezone: string }) {
  const quote = quoteForDay(timezone);

  return (
    <Card className="relative mt-2.5 overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-5 select-none font-display text-[92px] leading-none text-rose-soft"
      >
        “
      </span>
      <div className="relative flex items-center justify-between gap-3">
        <div className="font-mono text-[9.5px] uppercase tracking-[0.13em] text-mauve">
          A thought for today
        </div>
        <span className="inline-flex items-center gap-1 text-[9px] text-faint">
          <Icon name="spark" className="size-3" />
          Reflection
        </span>
      </div>
      <blockquote className="relative mt-3 max-w-[62ch] font-display text-[19px] leading-[1.38] tracking-[-0.02em] sm:text-[21px]">
        “{quote.text}”
      </blockquote>
      <div className="relative mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[10.5px] text-mauve">
        <span className="font-semibold text-plum">— {quote.author}</span>
        {quote.source ? (
          <span className="text-faint">{quote.source}</span>
        ) : null}
      </div>
    </Card>
  );
}

import { cn } from "@/lib/cn";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-acid text-ink">
        <span className="font-sans text-[15px] leading-none font-bold tracking-[-0.12em]">
          NO
        </span>
        <span className="absolute right-1 bottom-1 size-1 rounded-full bg-ink" />
      </span>
      {!compact && (
        <span className="font-sans text-[17px] leading-none font-bold tracking-[0.16em]">
          NOKE
        </span>
      )}
    </span>
  );
}

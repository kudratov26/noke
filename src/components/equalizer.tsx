import { cn } from "@/lib/cn";

export function Equalizer({
  playing,
  className,
}: {
  playing: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex h-3.5 items-end gap-[2px]", className)} aria-hidden="true">
      {[0.55, 0.9, 0.7, 1].map((height, index) => (
        <span
          key={index}
          className="w-[3px] origin-bottom rounded-full bg-acid"
          style={{
            height: `${height * 100}%`,
            animation: `equalize 0.9s ease-in-out ${index * 0.12}s infinite`,
            animationPlayState: playing ? "running" : "paused",
          }}
        />
      ))}
    </span>
  );
}

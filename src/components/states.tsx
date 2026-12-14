import { AlertCircle, Loader2, Music2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageLoading({ label = "Loading the catalog…" }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-sm text-fog">
        <Loader2 className="size-6 animate-spin text-acid" />
        {label}
      </div>
    </div>
  );
}

export function PageError({
  title = "Something went quiet.",
  body = "We couldn't load this page. Check your connection and try again.",
  onRetry,
}: {
  title?: string;
  body?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-card border border-ember/20 bg-ember/[0.05] p-8">
      <AlertCircle className="size-6 text-ember" />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-fog">{body}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-line/70 bg-coal/40 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-surface text-fog">
        <Music2 className="size-5" />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-fog">{body}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

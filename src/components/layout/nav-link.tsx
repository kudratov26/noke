"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function isNavActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SidebarNavLink({
  href,
  label,
  icon: Icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
        active ? "bg-cream text-ink" : "text-fog hover:bg-surface hover:text-cream",
      )}
    >
      <Icon className="size-4" />
      {label}
    </Link>
  );
}

export function ActiveSidebarNavLink(props: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  const pathname = usePathname();
  return <SidebarNavLink {...props} active={isNavActive(pathname, props.href)} />;
}

export function MobileNavLink({
  href,
  label,
  icon: Icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition",
        active ? "text-acid" : "text-fog hover:text-cream",
      )}
    >
      <Icon className="size-5" />
      {label}
    </Link>
  );
}

export function ActiveMobileNavLink(props: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  const pathname = usePathname();
  return <MobileNavLink {...props} active={isNavActive(pathname, props.href)} />;
}

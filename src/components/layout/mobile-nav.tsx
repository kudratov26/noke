import { Home, Library, Search } from "lucide-react";
import { Suspense } from "react";
import { ActiveMobileNavLink, MobileNavLink } from "./nav-link";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Library", icon: Library },
];

export function MobileNav() {
  return (
    <nav
      className="fixed right-0 bottom-0 left-0 z-40 flex h-16 items-stretch border-t border-line/80 bg-coal/95 px-2 backdrop-blur-2xl md:hidden"
      aria-label="Main"
    >
      {items.map(({ href, label, icon }) => (
        <Suspense
          key={href}
          fallback={<MobileNavLink href={href} label={label} icon={icon} />}
        >
          <ActiveMobileNavLink href={href} label={label} icon={icon} />
        </Suspense>
      ))}
    </nav>
  );
}

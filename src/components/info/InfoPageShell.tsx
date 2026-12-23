import Link from "@/components/ui/link";
import { cn } from "@/lib/utils";

const INFO_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export function InfoPageShell({
  current,
  title,
  intro,
  children,
}: {
  current: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8 pb-24 pt-3 lg:pt-12">
      <section className="flex flex-col gap-5">
        <nav
          aria-label="Store information"
          className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0"
        >
          {INFO_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === current ? "page" : undefined}
              className="press flex h-12 shrink-0 items-center rounded-pill border border-line px-5 font-medium aria-[current=page]:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-bg"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <h1 className="font-display text-[72px] leading-[0.82] lg:text-[min(180px,12vw)]">
          {title}
        </h1>
        <p className="max-w-[600px] text-[19px] leading-[1.45] text-muted">
          {intro}
        </p>
      </section>

      <div className={cn("grid max-w-[920px] gap-4")}>{children}</div>
    </div>
  );
}

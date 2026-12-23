"use client";

import Image from "next/image";
import Link from "@/components/ui/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";

import { formatPriceFromEuros } from "@/utils/formatters";

const STORAGE_KEY = "estore:recently-viewed";
const MAX_STORED = 8;
const MAX_SHOWN = 4;

export type ViewedProductSummary = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  color?: string;
};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerSnapshot() {
  return "[]";
}

function parseList(raw: string): ViewedProductSummary[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as ViewedProductSummary[]).filter(
          (entry) =>
            entry &&
            typeof entry.id === "number" &&
            typeof entry.name === "string" &&
            typeof entry.image === "string",
        )
      : [];
  } catch {
    return [];
  }
}

export function RecentlyViewed({ current }: { current: ViewedProductSummary }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const items = useMemo(
    () => parseList(raw).filter((entry) => entry.id !== current.id).slice(0, MAX_SHOWN),
    [raw, current.id],
  );

  useEffect(() => {
    try {
      const existing = parseList(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      const updated = [current, ...existing.filter((entry) => entry.id !== current.id)].slice(
        0,
        MAX_STORED,
      );
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors (private mode / quota).
    }
  }, [current]);

  if (items.length === 0) return null;

  return (
    <section className="flex flex-col gap-6 border-t border-line py-16">
      <h2 className="font-display text-[40px] leading-[0.9] lg:text-[64px]">
        Recently viewed
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {items.map((item) => {
          const href = item.color
            ? `/${item.category}/${item.id}?variant=${encodeURIComponent(item.color)}`
            : `/${item.category}/${item.id}`;
          return (
            <Link key={item.id} href={href} className="group flex flex-col gap-2.5">
              <div className="relative aspect-[2/3] overflow-hidden rounded-photo bg-photo">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 1023px) 46vw, 23vw"
                  className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="line-clamp-1 font-medium group-hover:underline group-hover:underline-offset-4">
                  {item.name}
                </span>
                <span className="shrink-0 tabular-nums text-muted">
                  {formatPriceFromEuros(item.price)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

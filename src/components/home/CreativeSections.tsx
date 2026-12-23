"use client";

import Image from "next/image";
import Link from "@/components/ui/link";
import { useMemo, useState } from "react";

import { PieceTile } from "@/components/catalog/PieceTile";
import { ArrowRightIcon } from "@/components/icons";
import { swatchBackground } from "@/constants/colors";
import type { ProductWithVariants } from "@/lib/db/drizzle/schema";
import { cn } from "@/lib/utils";
import { formatPriceFromEuros } from "@/utils/formatters";

import { DropAccessForm } from "./DropAccessForm";

type FilterKey = "all" | "sweatshirts" | "t-shirts" | "pants";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "sweatshirts", label: "Sweatshirts" },
  { key: "t-shirts", label: "T-shirts" },
  { key: "pants", label: "Pants" },
];

const FABRIC_NOTES: Record<string, string> = {
  sweatshirts: "460 GSM brushed fleece",
  "t-shirts": "280 GSM combed cotton",
  pants: "Heavy twill & washed denim",
};

function variantHref(product: ProductWithVariants, color: string) {
  return `/${product.category}/${product.id}?variant=${encodeURIComponent(color)}`;
}

/* -------------------------------------------------------------------------- */
/*  1. Interactive Product Card (angle-2 hover crossfade + live swatch swap)  */
/* -------------------------------------------------------------------------- */
function EditorialProductCard({ product }: { product: ProductWithVariants }) {
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = product.variants[variantIdx] ?? product.variants[0];
  const primaryImg = variant?.images[0] ?? product.img;
  const href = variant ? variantHref(product, variant.color) : `/${product.category}/${product.id}`;

  return (
    <article className="group/piece flex flex-col gap-3">
      <PieceTile
        product={product}
        variant={variant}
        href={href}
        src={primaryImg}
        sizes="(max-width: 767px) 84vw, (max-width: 1279px) 46vw, 31vw"
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            href={href}
            className="text-[15px] font-medium leading-snug transition-opacity hover:opacity-75"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5" role="group" aria-label={`Colorways for ${product.name}`}>
              {product.variants.map((option, idx) => (
                <button
                  key={option.id}
                  type="button"
                  title={option.color}
                  aria-label={`Show ${product.name} in ${option.color}`}
                  aria-pressed={idx === variantIdx}
                  onClick={() => setVariantIdx(idx)}
                  className={cn(
                    "grid size-5 place-items-center rounded-pill transition-shadow",
                    idx === variantIdx && "ring-1 ring-fg ring-offset-2 ring-offset-bg",
                  )}
                >
                  <span
                    className="size-3.5 rounded-pill shadow-[0_0_0_1px_var(--line)]"
                    style={{ background: swatchBackground(option.color) }}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs text-muted">{variant?.color}</span>
          </div>
        </div>

        <span className="shrink-0 whitespace-nowrap text-[15px] font-medium tabular-nums">
          {formatPriceFromEuros(product.price)}
        </span>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Export: 3 Flagship Interactive Editorial Chapters                    */
/* -------------------------------------------------------------------------- */
export function CreativeSections({ products }: { products: ProductWithVariants[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [lookIdx, setLookIdx] = useState(0);
  const [hoveredArchiveId, setHoveredArchiveId] = useState<number | null>(null);

  // Skip the top 4 hero products so every section reveals fresh pieces
  const deeper = useMemo(() => (products.length > 8 ? products.slice(4) : products), [products]);

  const editItems = useMemo(() => {
    const source = filter === "all" ? deeper : products.filter((p) => p.category === filter);
    return source.slice(0, 6);
  }, [filter, deeper, products]);

  // Build 3 curated switchable looks
  const looks = useMemo(() => {
    const sweatshirts = products.filter((p) => p.category === "sweatshirts");
    const tees = products.filter((p) => p.category === "t-shirts");
    const pants = products.filter((p) => p.category === "pants");

    const buildLook = (
      id: string,
      title: string,
      subtitle: string,
      sIdx: number,
      pIdx: number,
      tIdx: number,
    ) => {
      const items = [sweatshirts[sIdx], pants[pIdx], tees[tIdx]].filter(
        (x): x is ProductWithVariants => Boolean(x),
      );
      return {
        id,
        title,
        subtitle,
        hero: items[0],
        items,
        total: items.reduce((sum, item) => sum + Number(item.price), 0),
      };
    };

    return [
      buildLook(
        "01",
        "The uniform",
        "Boxy washed fleece anchored by heavy workwear canvas and a crisp base layer.",
        1,
        2,
        5,
      ),
      buildLook(
        "02",
        "Off-pitch",
        "Retro jersey geometry paired with fluid wide-leg tailoring for effortless drape.",
        2,
        3,
        1,
      ),
      buildLook(
        "03",
        "After hours",
        "Sun-faded charcoal tones with wide carpenter proportions and raw finished edges.",
        3,
        1,
        4,
      ),
    ].filter((look) => look.items.length >= 2 && Boolean(look.hero));
  }, [products]);

  const activeLook = looks[lookIdx] ?? looks[0];

  // Archive index: 6 distinct garments with floating hover preview
  const archiveItems = useMemo(() => deeper.slice(6, 12).length >= 4 ? deeper.slice(6, 12) : deeper.slice(0, 6), [deeper]);
  const activeArchive =
    archiveItems.find((item) => item.id === hoveredArchiveId) ?? archiveItems[0];

  return (
    <div className="flex flex-col">
      {/* ================================================================== */}
      {/* CHAPTER 01 · THE EDIT — Filterable, live swatch, hover crossfade   */}
      {/* ================================================================== */}
      <section className="flex flex-col gap-10 border-t border-line py-20 lg:py-28">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2">
            <span className="text-xs uppercase tracking-[0.14em] text-muted">
              Selected pieces · Season 01
            </span>
            <h2 className="font-display text-[56px] leading-[0.84] lg:text-[min(112px,7.6vw)]">
              The edit
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter the edit by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTERS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={cn(
                    "press h-11 rounded-pill border px-5 text-13 font-medium transition-colors",
                    active
                      ? "border-fg bg-fg text-bg"
                      : "border-line text-fg hover:border-fg",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {editItems.map((product) => (
            <EditorialProductCard key={`${filter}-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* CHAPTER 02 · CAMPAIGN LOOKBOOK — Switchable sticky editorial looks */}
      {/* ================================================================== */}
      {activeLook ? (
        <section className="grid items-start gap-10 border-t border-line py-20 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16 lg:py-28">
          <div className="flex flex-col gap-4 lg:sticky lg:top-8">
            <div className="relative aspect-[3/4] overflow-hidden rounded-photo-lg bg-photo lg:aspect-auto lg:h-[min(82vh,820px)]">
              <Image
                key={activeLook.id}
                src={activeLook.hero.variants[0]?.images[0] ?? activeLook.hero.img}
                alt={`Look ${activeLook.id}: ${activeLook.title}`}
                fill
                sizes="(max-width: 1023px) 100vw, 54vw"
                className="animate-fade-in object-cover object-top"
              />
              <div className="absolute left-5 top-5 rounded-pill border border-line bg-bg px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-fg">
                Look {activeLook.id} / 0{looks.length}
              </div>
            </div>

            {/* Minimal look switcher */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {looks.map((look, idx) => (
                  <button
                    key={look.id}
                    type="button"
                    aria-pressed={idx === lookIdx}
                    onClick={() => setLookIdx(idx)}
                    className={cn(
                      "press h-10 rounded-pill border px-4 text-xs font-semibold uppercase tracking-wide transition-colors",
                      idx === lookIdx
                        ? "border-fg bg-fg text-bg"
                        : "border-line text-muted hover:border-fg hover:text-fg",
                    )}
                  >
                    {look.id} · {look.title}
                  </button>
                ))}
              </div>
              <span className="hidden text-xs tabular-nums text-muted sm:inline">
                {formatPriceFromEuros(activeLook.total)} complete
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-10 lg:pt-4">
            <div className="flex flex-col gap-4">
              <span className="text-xs uppercase tracking-[0.14em] text-muted">
                Editorial styling · Look {activeLook.id}
              </span>
              <h2 className="font-display text-[60px] leading-[0.82] lg:text-[min(120px,8vw)]">
                {activeLook.title}
              </h2>
              <p className="max-w-[440px] text-[15px] leading-relaxed text-muted">
                {activeLook.subtitle}
              </p>
            </div>

            <div className="flex flex-col border-t border-line">
              {activeLook.items.map((item, idx) => {
                const variant = item.variants[0];
                return (
                  <Link
                    key={item.id}
                    href={variant ? variantHref(item, variant.color) : `/${item.category}/${item.id}`}
                    className="group flex items-center gap-5 border-b border-line py-5 transition-colors hover:bg-fg/[0.03]"
                  >
                    <div className="relative h-[108px] w-[82px] shrink-0 overflow-hidden rounded-[14px] bg-photo">
                      <Image
                        src={variant?.images[0] ?? item.img}
                        alt={item.name}
                        fill
                        sizes="82px"
                        className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex min-w-0 grow flex-col gap-1">
                      <span className="text-xs uppercase tracking-wide text-muted">
                        0{idx + 1} · {item.category} · {variant?.color}
                      </span>
                      <span className="text-[16px] font-medium leading-snug">
                        {item.name}
                      </span>
                      <span className="text-sm tabular-nums text-muted">
                        {formatPriceFromEuros(item.price)}
                      </span>
                    </div>
                    <span className="grid size-11 shrink-0 place-items-center rounded-pill border border-line transition-[background-color,color,border-color,transform] duration-150 group-hover:translate-x-0.5 group-hover:border-fg group-hover:bg-fg group-hover:text-bg">
                      <ArrowRightIcon />
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs uppercase tracking-wide text-muted">
                  Complete 3-piece total
                </span>
                <span className="text-2xl font-semibold tabular-nums">
                  {formatPriceFromEuros(activeLook.total)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  href="/help/size-guide"
                  className="press inline-flex h-14 items-center rounded-pill border border-line px-6 text-13 font-medium transition-colors hover:border-fg"
                >
                  Size guide
                </Link>
                <Link
                  href="/new-in"
                  className="press inline-flex h-14 items-center gap-2.5 rounded-pill bg-fg px-7 text-13 font-semibold text-bg"
                >
                  Shop all
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ================================================================== */}
      {/* CHAPTER 03 · ARCHIVE INDEX — Typographic rows + hover preview      */}
      {/* ================================================================== */}
      {archiveItems.length > 0 && activeArchive ? (
        <section className="flex flex-col gap-10 border-t border-line py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-[0.14em] text-muted">
                Full catalog index · {products.length} pieces
              </span>
              <h2 className="font-display text-[56px] leading-[0.84] lg:text-[min(104px,7vw)]">
                Archive
              </h2>
            </div>
            <Link
              href="/new-in"
              className="press inline-flex items-center gap-2 text-13 font-medium underline underline-offset-4 hover:opacity-75"
            >
              View full collection
              <ArrowRightIcon />
            </Link>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
            <div className="flex flex-col border-t border-line">
              {archiveItems.map((item, idx) => {
                const variant = item.variants[0];
                const isActive = item.id === activeArchive.id;
                return (
                  <Link
                    key={item.id}
                    href={variant ? variantHref(item, variant.color) : `/${item.category}/${item.id}`}
                    onMouseEnter={() => setHoveredArchiveId(item.id)}
                    onFocus={() => setHoveredArchiveId(item.id)}
                    className={cn(
                      "group flex items-center justify-between gap-6 border-b border-line py-6 transition-opacity",
                      isActive ? "opacity-100" : "opacity-65 hover:opacity-100",
                    )}
                  >
                    <div className="flex min-w-0 items-baseline gap-5">
                      <span className="shrink-0 font-display text-xl tabular-nums text-muted">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="font-display-75 text-[28px] leading-[0.95] lg:text-[42px]">
                          {item.name}
                        </span>
                        <span className="text-xs text-muted">
                          {FABRIC_NOTES[item.category] ?? item.category} · {variant?.color}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="text-[15px] font-medium tabular-nums">
                        {formatPriceFromEuros(item.price)}
                      </span>
                      <span
                        className={cn(
                          "hidden size-10 place-items-center rounded-pill border transition-colors sm:grid",
                          isActive
                            ? "border-fg bg-fg text-bg"
                            : "border-line text-fg",
                        )}
                      >
                        <ArrowRightIcon />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Sticky portrait preview */}
            <Link
              href={
                activeArchive.variants[0]
                  ? variantHref(activeArchive, activeArchive.variants[0].color)
                  : `/${activeArchive.category}/${activeArchive.id}`
              }
              className="hidden lg:sticky lg:top-8 lg:block"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-photo-lg bg-photo">
                <Image
                  key={activeArchive.id}
                  src={activeArchive.variants[0]?.images[0] ?? activeArchive.img}
                  alt={activeArchive.name}
                  fill
                  sizes="340px"
                  className="animate-fade-in object-cover object-top"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{activeArchive.name}</span>
                <span className="tabular-nums text-muted">
                  {formatPriceFromEuros(activeArchive.price)}
                </span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      {/* ================================================================== */}
      {/* SIGN-OFF · Minimalist Early Access + Service Line                  */}
      {/* ================================================================== */}
      <section className="flex flex-col gap-10 border-t border-line py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-8 rounded-photo-lg bg-fg p-8 text-bg lg:flex-row lg:items-end lg:p-12">
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.14em] opacity-70">
              Private drop list · No spam
            </span>
            <h2 className="font-display text-[56px] leading-[0.84] lg:text-[min(104px,7vw)]">
              Early access
            </h2>
            <p className="max-w-[420px] text-sm leading-relaxed opacity-80">
              First dibs on restocks, seasonal capsules, and limited washes.
            </p>
          </div>
          <DropAccessForm />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs uppercase tracking-[0.1em] text-muted">
          <span>Free shipping over €75</span>
          <span>Express 1–2 business days</span>
          <span>Free 30-day returns</span>
          <span>Tracked EU · UK · US · CA</span>
        </div>
      </section>
    </div>
  );
}

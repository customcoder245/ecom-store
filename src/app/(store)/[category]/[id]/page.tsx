import { Suspense } from "react";
import { notFound } from "next/navigation";

import { RecentlyViewed } from "@/components/product-page/RecentlyViewed";
import { SingleProduct } from "@/components/product-page/SingleProduct";
import { SingleProductSkeleton } from "@/components/product-page/SingleProductSkeleton";
import { SuspenseRandomProducts } from "@/components/product-page/RandomProducts";
import { getProduct } from "@/app/actions";
import { ProductCategoryZod } from "@/lib/db/drizzle/schema";
import { pickFirst } from "@/utils/pick-first";
import { displayName } from "@/utils/product-name";
import { pageTitle, siteConfig } from "@/constants/site";
import { parsePositiveIntegerId } from "@/lib/routing/positive-integer-id";

type PageProps = {
  params: Promise<{ id: string; category: string }>;
  searchParams: Promise<{ variant: string | undefined }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const productId = parsePositiveIntegerId(id);

  if (productId === null) {
    return {
      title: pageTitle("Product"),
      description: `Explore the latest product details at ${siteConfig.name}.`,
    };
  }

  const product = await getProduct(productId);

  if (!product) {
    return {
      title: pageTitle("Product not found"),
      description: "The requested product is not available.",
    };
  }

  return {
    title: pageTitle(displayName(product.name)),
    description: product.description,
  };
}

async function DynamicProductContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; category: string }>;
  searchParams: Promise<{ variant: string | undefined }>;
}) {
  const [{ id, category }, sp] = await Promise.all([params, searchParams]);
  const selectedVariantColor = pickFirst(sp, "variant");
  const productId = parsePositiveIntegerId(id);

  if (
    !ProductCategoryZod.safeParse(category).success ||
    productId === null
  ) {
    notFound();
  }

  const product = await getProduct(productId);
  const activeVariant =
    product?.variants.find((v) => v.color === selectedVariantColor) ??
    product?.variants[0];

  return (
    <>
      <SingleProduct
        id={productId}
        category={category}
        selectedVariantColor={selectedVariantColor}
      />
      <SuspenseRandomProducts productIdToExclude={productId} />
      {product ? (
        <RecentlyViewed
          current={{
            id: product.id,
            name: displayName(product.name),
            category: product.category,
            price: product.price,
            image: activeVariant?.images[0] ?? product.img,
            color: activeVariant?.color,
          }}
        />
      ) : null}
    </>
  );
}

export default async function ProductPage({ params, searchParams }: PageProps) {
  return (
    <section>
      <Suspense fallback={<SingleProductSkeleton />}>
        <DynamicProductContent params={params} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

export const siteConfig = {
  name: "estore",
  description:
    "Modern ecommerce template built with Next.js 16, React 19, Drizzle, Better Auth, Supabase, and Stripe.",
  stripeSource: "estore",
  mailerUserAgent: "estore-mailer",
} as const;

export function pageTitle(title: string) {
  return `${title} | ${siteConfig.name}`;
}

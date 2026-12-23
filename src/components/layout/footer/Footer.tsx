import Link from "@/components/ui/link";

import { helpLinks } from "@/constants/navigation";
import { siteConfig } from "@/constants/site";

import { FooterAccountLink } from "./FooterAccountLink";

/**
 * Below desktop the product and bag pages pin a purchase bar to the bottom
 * of the screen: the footer ends above it (--cta-clearance, globals.css).
 */
export const Footer = () => {
  return (
    <footer className="[body:has([data-error-page])_&]:hidden [body:has([data-admin-page])_&]:hidden [body:has([data-auth-page])_&]:hidden flex flex-col gap-6 overflow-clip border-t border-line px-4 pb-6 lg:px-8 max-lg:[body:has([data-fixed-cta])_&]:pb-[calc(max(24px,env(safe-area-inset-bottom))_+_var(--cta-clearance)_+_16px)]">
      <div className="flex flex-wrap justify-between gap-4 pt-6 text-sm">
        <nav aria-label="Help" className="flex flex-wrap gap-x-6 gap-y-2">
          {helpLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline hover:underline-offset-[3px]">
              {link.label}
            </Link>
          ))}
          <Link href="/about" className="hover:underline hover:underline-offset-[3px]">
            About
          </Link>
          <Link href="/contact" className="hover:underline hover:underline-offset-[3px]">
            Contact
          </Link>
          <Link href="/privacy" className="hover:underline hover:underline-offset-[3px]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:underline hover:underline-offset-[3px]">
            Terms
          </Link>
        </nav>
        <nav aria-label="Account" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/orders" className="hover:underline hover:underline-offset-[3px]">
            Orders
          </Link>
          <Link href="/wishlist" className="hover:underline hover:underline-offset-[3px]">
            Wishlist
          </Link>
          <FooterAccountLink />
        </nav>
      </div>
      <p
        aria-hidden="true"
        className="select-none text-center font-display text-[min(360px,22vw)] leading-[0.76]"
      >
        {siteConfig.name}
      </p>
    </footer>
  );
};

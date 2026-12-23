import Link from "@/components/ui/link";
import { InfoPageShell } from "@/components/info/InfoPageShell";
import { pageTitle } from "@/constants/site";

export const metadata = {
  title: pageTitle("Contact"),
};

export default function ContactPage() {
  return (
    <InfoPageShell
      current="/contact"
      title="Contact"
      intro="Questions about sizing, an order in transit, or a return? Reach us directly—we reply within one business day."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-photo-lg border border-line bg-fg/[0.03] p-6">
          <span className="text-xs uppercase tracking-wide text-muted">Email</span>
          <span className="text-lg font-semibold">support@estore.example</span>
          <p className="text-sm text-muted">Include your order number for faster help with deliveries or returns.</p>
        </div>
        <div className="flex flex-col gap-3 rounded-photo-lg border border-line bg-fg/[0.03] p-6">
          <span className="text-xs uppercase tracking-wide text-muted">Self-service</span>
          <p className="text-sm text-muted">Check order status, sizing charts, or shipping windows anytime.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href="/orders" className="press inline-flex h-10 items-center rounded-pill bg-fg px-5 text-13 font-semibold text-bg">
              My orders
            </Link>
            <Link href="/help/size-guide" className="press inline-flex h-10 items-center rounded-pill border border-line px-5 text-13 font-medium">
              Size guide
            </Link>
          </div>
        </div>
      </div>
    </InfoPageShell>
  );
}

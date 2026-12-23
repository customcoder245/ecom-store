import { InfoPageShell } from "@/components/info/InfoPageShell";
import { pageTitle } from "@/constants/site";

export const metadata = {
  title: pageTitle("Terms"),
};

export default function TermsPage() {
  return (
    <InfoPageShell
      current="/terms"
      title="Terms"
      intro="Clear, straightforward terms covering orders, pricing, shipping, and returns at estore."
    >
      {[
        ["Pricing & currency", "All prices are listed in EUR (€). Final shipping and applicable taxes are confirmed at checkout before payment."],
        ["Shipping", "Standard orders ship within 1–2 business days with free standard shipping on orders over €75."],
        ["Returns", "Unworn items with original tags may be returned within 30 days of delivery for a full refund to the original payment method."],
      ].map(([title, body]) => (
        <article key={title} className="flex flex-col gap-2 rounded-photo-lg border border-line bg-fg/[0.03] p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm leading-relaxed text-muted">{body}</p>
        </article>
      ))}
    </InfoPageShell>
  );
}

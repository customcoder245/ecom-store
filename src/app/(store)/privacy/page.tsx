import { InfoPageShell } from "@/components/info/InfoPageShell";
import { pageTitle } from "@/constants/site";

export const metadata = {
  title: pageTitle("Privacy"),
};

export default function PrivacyPage() {
  return (
    <InfoPageShell
      current="/privacy"
      title="Privacy"
      intro="We collect only what we need to run your account, process orders, and deliver updates you ask for."
    >
      {[
        ["Account & orders", "When you register or check out, we store your name, email address, order items, and delivery details securely in Postgres."],
        ["Payments", "Card details are handled exclusively by Stripe. estore never stores your full card number or security code."],
        ["Drop list emails", "Emails submitted through Early Access are used solely to notify you about new drops and restocks."],
      ].map(([title, body]) => (
        <article key={title} className="flex flex-col gap-2 rounded-photo-lg border border-line bg-fg/[0.03] p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm leading-relaxed text-muted">{body}</p>
        </article>
      ))}
    </InfoPageShell>
  );
}

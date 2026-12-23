import { InfoPageShell } from "@/components/info/InfoPageShell";
import { pageTitle } from "@/constants/site";

export const metadata = {
  title: pageTitle("About"),
};

export default function AboutPage() {
  return (
    <InfoPageShell
      current="/about"
      title="About"
      intro="estore is an independent essentials label focused on heavyweight fabrics, boxy proportions, and small-batch garment-dyed drops."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["01", "Weight over hype", "Every tee starts at 280 GSM combed cotton and every fleece sits at 460 GSM so pieces keep their drape wash after wash."],
          ["02", "Limited runs", "We release focused capsules across t-shirts, pants, and sweatshirts in two considered colorways per silhouette."],
          ["03", "Built to wear", "Sun-faded washes, reinforced seams, and relaxed fits designed to slot straight into your everyday rotation."],
        ].map(([num, heading, body]) => (
          <article key={num} className="flex flex-col gap-3 rounded-photo-lg border border-line bg-fg/[0.03] p-6">
            <span className="font-display text-[48px] leading-none">{num}</span>
            <h2 className="text-lg font-semibold">{heading}</h2>
            <p className="text-sm leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </div>
    </InfoPageShell>
  );
}

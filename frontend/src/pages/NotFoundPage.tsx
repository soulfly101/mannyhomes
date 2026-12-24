import { Link } from "react-router";
import { buttonClass, sectionClass } from "../landing/parts";
import { SitePage } from "../landing/SitePage";
import { usePageTitle } from "@/lib/title";

/** Any address that doesn't exist (or belongs to a feature that's switched off). */
export function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <SitePage>
      <section className={`${sectionClass} py-12 md:py-16`}>
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">We can't find that page</h1>
        <p className="mt-3 max-w-prose text-muted-foreground">The link may be old or mistyped. You can see our apartments, or send us a message below.</p>
        <Link to="/residences" className={`${buttonClass} mt-6`}>
          See the apartments
        </Link>
      </section>
    </SitePage>
  );
}

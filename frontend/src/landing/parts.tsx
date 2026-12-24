import { cn } from "@/lib/utils";

/** First thing the Tab key reaches: jumps past the menu. Only visible while focused. */
export function SkipLink({ to = "#main" }: { to?: string }) {
  return (
    <a href={to} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-card focus:px-5 focus:py-3 focus:font-semibold focus:text-foreground focus:shadow-xl">
      Skip to content
    </a>
  );
}

/** Section heading with an optional line under it. `as="h1"` when it's the page's main heading. */
export function SectionHead({ title, lead, id, as: Heading = "h2" }: { title: string; lead?: string; id: string; as?: "h1" | "h2" }) {
  return (
    <div>
      <Heading id={id} className={cn("text-balance text-3xl font-bold leading-tight tracking-tight", Heading === "h1" ? "md:text-5xl" : "md:text-4xl")}>
        {title}
      </Heading>
      {lead && <p className="mt-3 max-w-prose text-muted-foreground">{lead}</p>}
    </div>
  );
}

/** Solid accent pill button/link. Lifts 2px on hover. */
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition duration-300 ease-out hover:bg-primary/90 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Link in the hero menu: rises 2px and a thin underline slides in from the left on hover or keyboard focus.
 * Movement is only applied when the device allows motion (`motion-safe:`).
 */
export const navLinkClass =
  "relative inline-flex min-h-11 items-center text-white/85 transition duration-300 ease-out after:absolute after:bottom-2 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 after:ease-out hover:text-white hover:after:scale-x-100 focus-visible:text-white focus-visible:after:scale-x-100 motion-safe:hover:-translate-y-0.5";

/**
 * Rounded filter chip (location choices). Pops out on hover: grows slightly, rises and gets a soft shadow;
 * presses in when clicked. Movement only when the device allows motion.
 * The selected one is dark, not terracotta, so it never looks like a button to press.
 */
export const chipClass = (selected: boolean) =>
  cn(
    "min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition duration-200 ease-out hover:shadow-sm motion-safe:hover:-translate-y-0.5 motion-safe:hover:scale-105 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    selected ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground/30 hover:bg-secondary",
  );

export const outlineButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-foreground/20 bg-transparent px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * A photo (or card with a photo) that pops out on hover: it grows, rises and gets a deeper shadow.
 * Put `photoZoom` on the image inside so it also zooms within its frame. Movement only when the device allows motion.
 */
export const photoPop =
  "group/photo relative block overflow-hidden rounded-xl bg-muted shadow-sm transition duration-300 ease-out hover:z-10 hover:shadow-xl motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
export const photoZoom = "h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover/photo:scale-105";

export const sectionClass = "mx-auto w-full max-w-6xl px-4 sm:px-6";

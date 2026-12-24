import { ABOUT } from "./content";
import { sectionClass } from "./parts";

/** Who Altheo Homes is, in plain words. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className={`${sectionClass} grid scroll-mt-24 gap-5 py-12 md:py-16 lg:grid-cols-[1fr_1.4fr] lg:gap-12`}>
      <h2 id="about-title" className="max-w-xs text-3xl font-bold leading-tight tracking-tight md:text-4xl">
        {ABOUT.title}
      </h2>
      <div className="flex max-w-prose flex-col gap-4 text-lg">
        {ABOUT.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </section>
  );
}

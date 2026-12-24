import { Link } from "react-router";
import { groupByBuilding, type Residence } from "../residences/data";
import { BuildingFeature } from "../residences/BuildingFeature";
import { RESIDENCES } from "./content";
import { SectionHead, buttonClass, sectionClass } from "./parts";

const PREVIEW_COUNT = 2;

/** Our buildings on the home page (ones with something free first, two at most); the rest are at /residences. */
export function ResidencesPreview({ residences }: { residences: Residence[] | null }) {
  const buildings = groupByBuilding(residences ?? []).sort((a, b) => Number(b.available > 0) - Number(a.available > 0));
  const shown = buildings.slice(0, PREVIEW_COUNT);
  const anyFree = buildings.some((b) => b.available > 0);
  return (
    <section id="residences" aria-labelledby="residences-title" className={`${sectionClass} scroll-mt-24 py-14 md:py-20`}>
      <SectionHead id="residences-title" title={anyFree ? RESIDENCES.freeTitle : RESIDENCES.title} />
      {residences === null && <p className="mt-6 text-muted-foreground">Loading apartments…</p>}
      {residences?.length === 0 && <p className="mt-6 text-muted-foreground">No apartments are listed yet. Send us a message and we'll tell you what's coming up.</p>}
      <div className="mt-8 flex flex-col gap-14 md:gap-20">
        {shown.map((g, i) => (
          <BuildingFeature key={g.key} group={g} index={i} />
        ))}
      </div>
      {buildings.length > shown.length && (
        <Link to="/residences" className={`${buttonClass} mt-10`}>
          See all {buildings.length} buildings
        </Link>
      )}
    </section>
  );
}

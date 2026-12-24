import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Reveal, sideFor } from "../components/Reveal";
import { formatCedis } from "../format";
import { photoPop, photoZoom } from "../landing/parts";
import { availability, coverFor, photoUrl, type BuildingGroup, type Residence } from "./data";

/** One apartment type as a full-width row linking to its page: name, how many are free, and the rent when it may be shown. */
export function ApartmentRow({ r, heading: Heading = "h3", showPricePrompt }: { r: Residence; heading?: "h3" | "h4"; showPricePrompt?: boolean }) {
  return (
    <li>
      <Link
        to={`/residences/${r.id}`}
        className="group flex min-h-16 items-center gap-4 rounded-md py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 flex-1">
          <Heading className="text-lg font-bold tracking-tight">{r.name}</Heading>
          {r.rent !== null ? (
            <span className="block text-sm font-semibold text-primary">{formatCedis(r.rent)} / month</span>
          ) : (
            showPricePrompt && <span className="block text-sm text-muted-foreground">Log in for the price</span>
          )}
        </span>
        <Badge tone={r.quantity ? "success" : "danger"}>{availability(r.quantity)}</Badge>
        <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 motion-safe:group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** A building shown large, with its apartments listed beside it. The photo changes side from one building to the next. */
export function BuildingFeature({ group, index, heading: Heading = "h3", showPricePrompt }: { group: BuildingGroup; index: number; heading?: "h2" | "h3"; showPricePrompt?: boolean }) {
  const { name, location, description, photo, rooms } = group;
  const flip = index % 2 === 1;
  const id = `building-${rooms[0].id}`;
  return (
    <article aria-labelledby={id} className={cn("grid items-center gap-6 lg:gap-12", flip ? "lg:grid-cols-[1fr_1.5fr]" : "lg:grid-cols-[1.5fr_1fr]")}>
      <Reveal from={sideFor(index)} className={cn(flip && "lg:order-2")}>
        <div className={cn(photoPop, "aspect-[4/3]")}>
          <img src={photo ? photoUrl(photo) : coverFor(rooms[0], "large")} alt={photo ? name : ""} className={cn(photoZoom, "absolute inset-0")} />
        </div>
      </Reveal>
      <div>
        <Heading id={id} className="text-3xl font-bold tracking-tight">
          {name}
        </Heading>
        <p className="mt-1 text-muted-foreground">{location}</p>
        {description && <p className="mt-3">{description}</p>}
        <ul className="mt-4 divide-y divide-border border-y border-border" aria-label={`Apartments at ${name}`}>
          {rooms.map((r) => (
            <ApartmentRow key={r.id} r={r} heading={Heading === "h2" ? "h3" : "h4"} showPricePrompt={showPricePrompt} />
          ))}
        </ul>
      </div>
    </article>
  );
}

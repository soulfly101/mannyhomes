import { useEffect, useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { HERO } from "./content";
import { buttonClass } from "./parts";
import { SiteNav } from "./SiteHeader";
import { GlassPanel } from "@/components/ui/glass-panel";
import { groupByBuilding, type Residence } from "../residences/data";
import { useScenePhoto } from "../residences/scenePhoto";
import { prefersReducedMotion } from "@/lib/motion";

/** What's free right now, from the live listings. Nothing while loading or when everything is taken. */
function availableNow(residences: Residence[]): string | null {
  const free = groupByBuilding(residences).filter((b) => b.available > 0);
  const total = free.reduce((n, b) => n + b.available, 0);
  if (!total) return null;
  return free.length === 1 ? `${total} available now at ${free[0].name}, ${free[0].location}` : `${total} available now across ${free.length} buildings`;
}

/** Full-width hero: the owner's building video (or photo) shown clearly, with the menu and the headline on dark glass. */
export function Hero({ residences }: { residences?: Residence[] | null }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => setReduced(prefersReducedMotion()), []);
  const showVideo = Boolean(HERO.video) && !reduced && !videoFailed;
  // The owner's own building photo once they've uploaded one (#38), else the stock photo.
  const photo = useScenePhoto();
  const available = availableNow(residences ?? []);

  return (
    <header id="top" className="relative isolate z-10 flex min-h-[88svh] flex-col overflow-hidden bg-ink text-white">
      {showVideo ? (
        <video
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          src={HERO.video}
          poster={photo}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <img src={photo} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      )}
      <div className="glass-rail glass-ink rounded-none border-x-0 border-t-0">
        <SiteNav />
      </div>

      <div className="mx-auto mt-auto w-full max-w-6xl px-4 pb-6 pt-24 sm:px-6 md:pb-10">
        <GlassPanel className="glass-ink flex max-w-lg flex-col items-start gap-4 p-6 md:p-8">
          <h1 id="home-title" tabIndex={-1} className="focus:outline-none text-balance text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl">{HERO.title}</h1>
          <p className="text-lg">{HERO.subtitle}</p>
          <Link to="/residences" className={cn(buttonClass, "bg-white text-ink hover:bg-white/90")}>
            {HERO.cta}
          </Link>
          {available && <p className="text-sm font-semibold">{available}</p>}
        </GlassPanel>
      </div>
    </header>
  );
}

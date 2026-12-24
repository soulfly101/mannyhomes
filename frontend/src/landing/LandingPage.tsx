import { GlassScene } from "@/components/ui/glass-scene";
import { useAllResidences } from "../residences/data";
import { useScenePhoto } from "../residences/scenePhoto";
import { usePageTitle } from "@/lib/title";
import { About } from "./About";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { LocationSection } from "./LocationSection";
import { SkipLink } from "./parts";
import { ResidencesPreview } from "./ResidencesPreview";
import { StickyHomeHeader } from "./SiteHeader";

/** Home page: the building, its apartments, who we are, where we are, and how to reach us. Copy lives in content.ts. */
export function LandingPage() {
  usePageTitle();
  // Every room type: grouped by building for the preview, and all of them for the contact form's list.
  const residences = useAllResidences();
  const scene = useScenePhoto();
  return (
    <div className="overflow-x-clip bg-background font-sans text-foreground">
      <SkipLink to="#home-title" />
      <Hero residences={residences} />
      <StickyHomeHeader />
      <GlassScene photo={scene} fixed>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-2 py-6 focus:outline-none sm:px-4 md:py-10">
          {/* One sheet for the whole story, so sections flow into each other instead of floating as separate boxes. */}
          <div className="glass-panel glass-stage divide-y divide-border overflow-hidden">
            <ResidencesPreview residences={residences} />
            <About />
            <LocationSection />
          </div>
        </main>
        <ContactSection residences={residences ?? []} enquiry={null} />
        <Footer />
      </GlassScene>
    </div>
  );
}

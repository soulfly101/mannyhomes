import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Link } from "react-router";
import { apiFetch } from "../api";
import type { ListingsResponse } from "../listings/types";
import { LOCATION } from "./content";
import { SectionHead, chipClass, sectionClass } from "./parts";

type Area = { name: string; buildings: { name: string; available: number }[] };

// Flat pin in the theme's colours (no shadow image), drawn with CSS so it matches the site.
const pin = L.divIcon({
  className: "",
  html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:var(--primary);border:3px solid var(--card)"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

/** Where our buildings are: a map with a pin per location, and the buildings and nearby places there. */
export function LocationSection() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [selected, setSelected] = useState("");
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    apiFetch<ListingsResponse>("/api/listings")
      .then((d) => {
        const byArea = new Map<string, Area>();
        for (const b of d.buildings) {
          const area = byArea.get(b.location) ?? { name: b.location, buildings: [] };
          area.buildings.push({ name: b.name, available: b.total_available });
          byArea.set(b.location, area);
        }
        const list = [...byArea.values()];
        setAreas(list);
        setSelected((s) => s || list[0]?.name || "");
      })
      .catch(() => setAreas([]));
  }, []);

  const pinned = useMemo(() => areas.filter((a) => LOCATION.areas[a.name]), [areas]);

  useEffect(() => {
    if (!mapEl.current || map.current) return;
    map.current = L.map(mapEl.current, { scrollWheelZoom: false, attributionControl: true }).setView(
      [LOCATION.centre.lat, LOCATION.centre.lng],
      10,
    );
    // Free with attribution; fine for this traffic (https://operations.osmfoundation.org/policies/tiles/).
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map.current);
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    const layer = L.layerGroup(
      pinned.map((a) => {
        const { lat, lng } = LOCATION.areas[a.name];
        return L.marker([lat, lng], { icon: pin, title: a.name, keyboard: false }).on("click", () => setSelected(a.name));
      }),
    ).addTo(map.current);
    return () => {
      layer.remove();
    };
  }, [pinned]);

  useEffect(() => {
    const info = LOCATION.areas[selected];
    if (map.current && info) map.current.setView([info.lat, info.lng], 13);
  }, [selected]);

  const current = areas.find((a) => a.name === selected);
  const nearby = LOCATION.areas[selected]?.nearby ?? [];

  return (
    <section id="location" aria-labelledby="location-title" className="scroll-mt-24 pt-12 md:pt-16">
      <div className={sectionClass}>
        <SectionHead id="location-title" title={areas.length === 1 ? `Find us in ${areas[0].name}` : LOCATION.title} />
        {areas.length > 1 && (
          <div role="group" aria-label="Choose a location" className="mt-5 flex flex-wrap gap-2">
            {areas.map((a) => (
              <button key={a.name} type="button" aria-pressed={selected === a.name} onClick={() => setSelected(a.name)} className={chipClass(selected === a.name)}>
                {a.name}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* The map runs to the edges of the sheet, with the buildings on a card over its corner (below it on phones). */}
      <div className="relative mt-8">
        <div ref={mapEl} role="region" aria-label="Map of Altheo Homes locations" className="z-0 h-[320px] md:h-[480px]" />
        <div className="border-t border-border bg-card p-5 md:absolute md:bottom-6 md:left-6 md:z-10 md:w-80 md:rounded-xl md:border md:shadow-xl">
          {current ? (
            <>
              <h3 className="text-lg font-bold tracking-tight">{current.name}</h3>
              {LOCATION.approximate && LOCATION.areas[current.name] && <p className="text-sm text-muted-foreground">The pin shows the approximate area.</p>}
              <ul className="mt-2 divide-y divide-border" aria-label={`Buildings in ${current.name}`}>
                {current.buildings.map((b) => (
                  <li key={b.name} className="flex justify-between gap-4 py-2">
                    <span className="font-medium">{b.name}</span>
                    <span className="text-muted-foreground">{b.available ? `${b.available} available` : "Fully booked"}</span>
                  </li>
                ))}
              </ul>
              {nearby.length > 0 && (
                <>
                  <h4 className="mt-3 text-sm font-semibold text-muted-foreground">Nearby</h4>
                  <ul className="mt-1 divide-y divide-border text-sm" aria-label={`Places near ${current.name}`}>
                    {nearby.map((p) => (
                      <li key={p.name} className="flex justify-between py-2">
                        <span>{p.name}</span>
                        <span className="text-muted-foreground">{p.minutes} min</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <Link to="/residences" className="mt-1 inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
                See the apartments
              </Link>
            </>
          ) : (
            <p className="text-muted-foreground">Our locations will appear here once buildings are listed.</p>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Everything editable on the landing page: copy, photos, locations and contact details.
 * Photos go in frontend/public/photos/ and the hero video in frontend/public/videos/.
 *
 * ⚠️ PLACEHOLDERS — confirm or replace before launch:
 *   - photos: stock photos, only used while a building or apartment has no uploaded photo
 *   - LOCATIONS: map pins are approximate area centres; `nearby` is empty until the owner lists real places
 *   - CONTACT: phone and email are empty, so hidden, until the owner gives them
 * Buildings, room types, prices and availability are NOT here: they come live from the admin inventory.
 */

export const BRAND = { name: "Altheo Homes", monogram: "A" };

export const PHOTOS = {
  hero: "/photos/hero.jpg",
  livingRoom: "/photos/two.jpg",
  bedroom: "/photos/one.jpg",
  lounge: "/photos/three.jpg",
};

export const HERO = {
  /** Owner's video of the buildings. Put it in public/videos/ and set e.g. "/videos/hero.mp4"; while empty, the photo is shown. */
  video: "",
  poster: PHOTOS.hero,
  title: "Apartments to rent in and around Accra",
  subtitle: "See our buildings, check which apartments are free, and message us to arrange a viewing.",
  cta: "See the apartments",
};

export const ABOUT = {
  title: "You deal with us directly",
  paragraphs: [
    "Altheo Homes rents out apartments in and around Accra, and we look after them ourselves. Your questions come to our team, from the first message onwards.",
    "Found one you like? Tell us which apartment and we'll arrange a time for you to see it.",
  ],
};

export const RESIDENCES = {
  title: "Our apartments",
  /** Used on the home page while at least one apartment is free. */
  freeTitle: "Apartments you can rent now",
  /** Thumbnail per room type name (lower case); anything else uses `fallback`. */
  photos: {
    "1 bedroom": PHOTOS.bedroom,
    "2 bedroom": PHOTOS.livingRoom,
    "3 bedroom": PHOTOS.lounge,
  } as Record<string, string>,
  fallback: PHOTOS.livingRoom,
};

export type Place = { name: string; minutes: number };
export type AreaInfo = { lat: number; lng: number; nearby: Place[] };

export const LOCATION = {
  title: "Where to find us",
  /** True while pins mark the middle of an area, not the exact building. Set to false once they are exact. */
  approximate: true,
  /**
   * Keyed by the building location exactly as entered in the admin (e.g. "Oyarifa").
   * PLACEHOLDER: approximate area centres; add real nearby places with travel times.
   */
  areas: {
    Oyarifa: { lat: 5.7728, lng: -0.1789, nearby: [] },
    "Oyarifa Special ICE": { lat: 5.7728, lng: -0.1789, nearby: [] },
    Aburi: { lat: 5.8484, lng: -0.1746, nearby: [] },
  } as Record<string, AreaInfo>,
  /** Centre of the map when nothing is selected (Accra). */
  centre: { lat: 5.6037, lng: -0.187 },
};

export const CONTACT = {
  // Empty means "not shown". Fill these in once there's a real number and a working mailbox.
  phone: "",
  email: "",
  title: "Arrange a viewing",
  lead: "Tell us which apartment you'd like to see and when suits you. We'll reply by email or phone.",
};

/** Site menu, shown on every page. Sections of the home page use "/#…" so they work from other pages too. */
export const NAV_LINKS = [
  { label: "Apartments", href: "/residences" },
  { label: "About", href: "/#about" },
  { label: "Location", href: "/#location" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_LINKS = [{ label: "Home", href: "/" }, ...NAV_LINKS];

/**
 * Everything editable on the landing page: copy, photos, facilities, locations and contact details.
 * Photos go in frontend/public/photos/ and the hero video in frontend/public/videos/.
 *
 * ⚠️ PLACEHOLDERS — confirm or replace before launch:
 *   - photos: stock apartment photos from the first version of the app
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
  /** Owner's video of the buildings. Until the file exists, the poster photo is shown. */
  video: "/videos/hero.mp4",
  poster: PHOTOS.hero,
  eyebrow: "Apartments in and around Accra",
  title: "Find a home you'll love.",
  subtitle: "Well-kept apartments across Altheo Homes' buildings. See what's free, then get in touch to arrange a viewing.",
  cta: "Explore residences",
};

export const EXPERIENCE = {
  eyebrow: "About Altheo Homes",
  lead: "We rent out apartments across several buildings in Ghana, and we look after them ourselves. Tell us what you need and we'll help you find the right one.",
  photo: PHOTOS.livingRoom,
  points: [
    { title: "In and around Accra", text: "Our buildings are in growing neighbourhoods, listed here by location." },
    { title: "See what's free", text: "Every apartment type shows how many are available right now." },
    { title: "Come and see it", text: "Send us a message and we'll arrange a time for you to visit." },
    { title: "One team to talk to", text: "You deal directly with Altheo Homes, from your first question onwards." },
  ],
};

export const RESIDENCES = {
  eyebrow: "Find your residence",
  title: "Available apartments",
  lead: "Every room type across our buildings, with what's free right now.",
  /** Thumbnail per room type name (lower case); anything else uses `fallback`. */
  photos: {
    "1 bedroom": PHOTOS.bedroom,
    "2 bedroom": PHOTOS.livingRoom,
    "3 bedroom": PHOTOS.lounge,
  } as Record<string, string>,
  fallback: PHOTOS.livingRoom,
};

export const FACILITIES = {
  eyebrow: "Facilities",
  title: "What you get at home",
  lead: "Comfortable rooms for resting, relaxing and having people over.",
  // Only add what every building really has (e.g. gated access, water, parking) once the owner confirms it.
  items: [
    { title: "Bright living rooms", text: "Open, airy spaces with natural light.", photo: PHOTOS.livingRoom },
    { title: "Quiet bedrooms", text: "Calm rooms made for proper rest.", photo: PHOTOS.bedroom },
    { title: "Comfortable lounges", text: "Room to relax and receive guests.", photo: PHOTOS.lounge },
  ],
};

export type Place = { name: string; minutes: number };
export type AreaInfo = { lat: number; lng: number; nearby: Place[] };

export const LOCATION = {
  eyebrow: "Location",
  title: "Where to find us",
  lead: "Choose an area to see our buildings there.",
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

export const GALLERY = {
  eyebrow: "Gallery",
  title: "Inside our homes",
  // PLACEHOLDER: replace with real photos of each room type.
  tabs: [
    { label: "1 bedroom", photos: [PHOTOS.bedroom, PHOTOS.livingRoom, PHOTOS.lounge] },
    { label: "2 bedroom", photos: [PHOTOS.livingRoom, PHOTOS.lounge, PHOTOS.bedroom] },
    { label: "3 bedroom", photos: [PHOTOS.lounge, PHOTOS.bedroom, PHOTOS.livingRoom] },
  ],
};

export const CALL_TO_ACTION = {
  eyebrow: "Ready for what's next?",
  title: "Interested in a residence?",
  lead: "Speak with our team to learn more about availability and pricing, or to arrange a viewing.",
  button: "Arrange a viewing",
  photo: PHOTOS.lounge,
};

export const CONTACT = {
  // Empty means "not shown". Fill these in once there's a real number and a working mailbox.
  phone: "",
  email: "",
  formTitle: "Have a question or want to arrange a viewing?",
};

/** Site menu, shown on every page. Sections of the home page use "/#…" so they work from other pages too. */
export const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Residences", href: "/residences" },
  { label: "Facilities", href: "/#facilities" },
  { label: "Location", href: "/#location" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_LINKS = [{ label: "Home", href: "/" }, ...NAV_LINKS];

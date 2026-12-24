import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../api";
import { useAuth } from "../auth/AuthContext";
import { RESIDENCES } from "../landing/content";
import type { ListingsResponse, RoomListing } from "../listings/types";

/** A room type in a building, flattened for the residence pages and the contact form. */
export type Residence = {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  rent: number | null;
  sanitation: number | null;
  /** null for visitors; 0 when the admin hasn't set it yet. */
  bookingDeposit: number | null;
  building: string;
  location: string;
  /** Uploaded photo ids, the room type's first and then its building's. */
  photos: string[];
  /** The building's own description and first photo, when known (from the full list). */
  buildingDescription?: string | null;
  buildingPhoto?: string;
};

/** A building with the apartments in it, in the order they were listed. */
export type BuildingGroup = {
  key: string;
  name: string;
  location: string;
  description: string | null;
  photo?: string;
  rooms: Residence[];
  available: number;
};

export function groupByBuilding(residences: Residence[]): BuildingGroup[] {
  const groups = new Map<string, BuildingGroup>();
  for (const r of residences) {
    const key = `${r.building}|${r.location}`;
    const g = groups.get(key) ?? { key, name: r.building, location: r.location, description: r.buildingDescription ?? null, photo: r.buildingPhoto, rooms: [], available: 0 };
    g.rooms.push(r);
    g.available += r.quantity;
    groups.set(key, g);
  }
  return [...groups.values()];
}

/** Where an uploaded photo is served: "thumb" (640 px) for cards, "large" (1600 px) for room pages. */
export const photoUrl = (id: string, size: "thumb" | "large" = "large") => `/api/photos/${encodeURIComponent(id)}/${size}.jpg`;

/** A residence's cover: its first uploaded photo, or the stock photo for its name until there are any. */
export const coverFor = (r: Pick<Residence, "name" | "photos">, size: "thumb" | "large" = "thumb") =>
  r.photos[0] ? photoUrl(r.photos[0], size) : photoFor(r.name);

export const photoFor = (name: string) => RESIDENCES.photos[name.toLowerCase()] ?? RESIDENCES.fallback;
export const availability = (n: number) => (n === 0 ? "Fully booked" : `${n} available`);

export const toResidences = (d: ListingsResponse): Residence[] =>
  d.buildings.flatMap((b) =>
    b.room_types.map((rt) => ({
      id: rt.id,
      name: rt.name,
      description: rt.description ?? b.description,
      quantity: rt.quantity_available,
      rent: rt.rent,
      sanitation: rt.sanitation_fee,
      bookingDeposit: rt.booking_deposit,
      building: b.name,
      location: b.location,
      photos: rt.photos ?? [],
      buildingDescription: b.description,
      buildingPhoto: b.photos?.[0],
    })),
  );

export const fromRoomListing = ({ room, building }: RoomListing): Residence => ({
  id: room.id,
  name: room.name,
  description: room.description ?? building.description,
  quantity: room.quantity_available,
  rent: room.rent,
  sanitation: room.sanitation_fee,
  bookingDeposit: room.booking_deposit,
  building: building.name,
  location: building.location,
  photos: room.photos ?? [],
});

/** Every listed room type (for the contact form's "Apartment" list and the landing preview). */
export function useAllResidences() {
  const [residences, setResidences] = useState<Residence[] | null>(null);
  useEffect(() => {
    let current = true;
    apiFetch<ListingsResponse>("/api/listings")
      .then((d) => current && setResidences(toResidences(d)))
      .catch(() => current && setResidences([]));
    return () => {
      current = false;
    };
  }, []);
  return residences;
}

export type RoomState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; residence: Residence; pricesVisible: boolean };

/** One room type by id. Loads again when someone logs in or out, so prices appear or disappear. */
export function useRoom(id: string | undefined): RoomState {
  const { user } = useAuth();
  const viewer = user === undefined ? undefined : (user?.id ?? null);
  const [state, setState] = useState<RoomState>({ status: "loading" });
  useEffect(() => {
    if (!id || viewer === undefined) return;
    let current = true;
    setState({ status: "loading" });
    apiFetch<RoomListing>(`/api/listings/rooms/${encodeURIComponent(id)}`)
      .then((d) => current && setState({ status: "ready", residence: fromRoomListing(d), pricesVisible: d.prices_visible }))
      .catch((e) => {
        if (!current) return;
        if (e instanceof ApiError && e.status === 404) setState({ status: "not-found" });
        else setState({ status: "error", message: e instanceof ApiError ? e.message : "Couldn't load this apartment. Try again." });
      });
    return () => {
      current = false;
    };
  }, [id, viewer]);
  return state;
}

import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { AuthProvider } from "../../src/auth/AuthContext";
import { LandingPage } from "../../src/landing/LandingPage";
import { LocationSection } from "../../src/landing/LocationSection";
import { calls as mapCalls, reset as resetMap } from "../mocks/leaflet";
import { googleOff, loggedOut, mockApi } from "../helpers";
import { listings } from "./fixtures";

beforeEach(() => {
  resetMap();
  window.matchMedia = jest.fn().mockImplementation((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  Element.prototype.scrollIntoView = jest.fn();
});

test("the location section pins known areas and lists their buildings", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  render(<LocationSection />, { wrapper: MemoryRouter });
  expect(await screen.findByRole("button", { name: "Oyarifa" })).toHaveAttribute("aria-pressed", "true");
  expect(within(screen.getByRole("list", { name: "Buildings in Oyarifa" })).getByText("Manny Building")).toBeInTheDocument();
  await waitFor(() => expect(mapCalls.markers.map((m) => m.title).sort()).toEqual(["Aburi", "Oyarifa"]));
  expect(mapCalls.tiles[0]).toContain("tile.openstreetmap.org");

  await userEvent.click(screen.getByRole("button", { name: "Aburi" }));
  expect(within(screen.getByRole("list", { name: "Buildings in Aburi" })).getByText("Fully booked")).toBeInTheDocument();
  expect(mapCalls.setView.at(-1)).toEqual([5.8484, -0.1746]);
});

test("clicking a map pin selects that area", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  render(<LocationSection />, { wrapper: MemoryRouter });
  await waitFor(() => expect(mapCalls.markers.length).toBeGreaterThan(0));
  const aburi = mapCalls.markers.find((m) => m.title === "Aburi")!;
  aburi.click!();
  await waitFor(() => expect(screen.getByRole("button", { name: "Aburi" })).toHaveAttribute("aria-pressed", "true"));
});

test("the whole landing page renders, with a preview of the residences linking to their own pages", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  render(
    <MemoryRouter>
      <AuthProvider>
        <LandingPage />
      </AuthProvider>
    </MemoryRouter>,
  );
  for (const id of ["residences", "about", "location", "contact"]) expect(document.getElementById(id)).not.toBeNull();
  expect(await screen.findByRole("heading", { level: 2, name: "Apartments you can rent now" })).toBeInTheDocument();
  const manny = within(screen.getByRole("list", { name: "Apartments at Manny Building" }));
  expect(manny.getAllByRole("link").map((c) => c.getAttribute("href"))).toEqual(["/residences/r1", "/residences/r2"]);
  expect(manny.getByText("2 available")).toBeInTheDocument();
  const footer = within(screen.getByRole("navigation", { name: "Footer" }));
  expect(footer.getByRole("link", { name: "Apartments" })).toHaveAttribute("href", "/residences");
  expect(footer.getByRole("link", { name: "About" })).toHaveAttribute("href", "/#about");
});

const renderHome = (body: ReturnType<typeof listings>) => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body } });
  render(
    <MemoryRouter>
      <AuthProvider>
        <LandingPage />
      </AuthProvider>
    </MemoryRouter>,
  );
};

test("the home page shows two buildings at most, ones with something free first", async () => {
  const many = listings(false);
  many.buildings.reverse();
  many.buildings.push({ ...many.buildings[1], id: "b3", name: "Third House", room_types: [{ ...many.buildings[1].room_types[0], id: "r9" }] });
  renderHome(many);
  expect(await screen.findByRole("link", { name: "See all 3 buildings" })).toHaveAttribute("href", "/residences");
  expect(screen.getAllByRole("article").map((a) => a.getAttribute("aria-labelledby"))).toEqual(["building-r1", "building-r9"]);
});

test("with nothing free, the heading doesn't promise an apartment", async () => {
  const full = listings(false);
  for (const b of full.buildings) for (const rt of b.room_types) rt.quantity_available = 0;
  renderHome(full);
  expect(await screen.findByRole("heading", { level: 2, name: "Our apartments" })).toBeInTheDocument();
  expect(screen.queryByText(/available now/)).not.toBeInTheDocument();
});

test("a building shows its own photo; without one, its first apartment's", async () => {
  const data = listings(false);
  data.buildings[0].photos = ["front"];
  data.buildings[1].room_types[0].photos = ["inside"];
  renderHome(data);
  expect(await screen.findByRole("img", { name: "Manny Building" })).toHaveAttribute("src", "/api/photos/front/large.jpg");
  expect(screen.getAllByRole("article")[1].querySelector("img")).toHaveAttribute("src", "/api/photos/inside/large.jpg");
});

test("one area needs no choosing: its name is in the heading", async () => {
  const one = listings(false);
  one.buildings.pop();
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: one } });
  render(<LocationSection />, { wrapper: MemoryRouter });
  expect(await screen.findByRole("heading", { level: 2, name: "Find us in Oyarifa" })).toBeInTheDocument();
  expect(screen.queryByRole("group", { name: "Choose a location" })).not.toBeInTheDocument();
  expect(screen.getByText("The pin shows the approximate area.")).toBeInTheDocument();
});

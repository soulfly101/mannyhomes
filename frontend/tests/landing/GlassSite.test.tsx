// The public site's liquid glass (DESIGN.md → Glass): dark glass menu and headline, one sheet for
// the home page, and the room page over its own photo.
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route } from "react-router";
import { AuthProvider } from "../../src/auth/AuthContext";
import { HERO } from "../../src/landing/content";
import { Hero } from "../../src/landing/Hero";
import { SiteHeader } from "../../src/landing/SiteHeader";
import { ResidenceDetailsPage } from "../../src/residences/ResidenceDetailsPage";
import { ResidencesPage } from "../../src/residences/ResidencesPage";
import { LandingPage } from "../../src/landing/LandingPage";
import { LoginPage } from "../../src/pages/LoginPage";
import { StatusPage } from "../../src/pages/StatusPage";
import { resetScenePhoto } from "../../src/residences/scenePhoto";
import { googleOff, loggedOut, mockApi, renderAt } from "../helpers";
import { listings } from "./fixtures";
import { roomListing } from "../residences/fixtures";

const inRouter = (ui: React.ReactElement) =>
  render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  resetScenePhoto();
  Element.prototype.scrollIntoView = jest.fn();
});

test("the menu bar is dark glass, so its white text stays readable over the page", () => {
  mockApi({ ...loggedOut, ...googleOff });
  const { container } = inRouter(<SiteHeader />);
  expect(container.querySelector("header")).toHaveClass("glass-rail", "glass-ink", "sticky");
});

test("the home headline sits on dark glass over the owner's own building photo once uploaded", async () => {
  const data = listings(false);
  data.buildings[0].photos = ["outside1"];
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: data } });
  const { container } = inRouter(<Hero />);
  const headline = screen.getByRole("heading", { level: 1 });
  expect(headline.closest(".glass-panel")).toHaveClass("glass-ink");
  await waitFor(() => expect(container.querySelector("img")).toHaveAttribute("src", "/api/photos/outside1/large.jpg"));
});

test("the room page sits on a frosted stage over the room's own photo", async () => {
  const listing = roomListing(true);
  listing.room.photos = ["inside", "outside"];
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) }, "GET /api/listings/rooms/r2": { body: listing } });
  const { container } = renderAt("/residences/r2", <Route path="/residences/:roomTypeId" element={<ResidenceDetailsPage />} />);
  const title = await screen.findByRole("heading", { level: 1, name: "2 bedroom" });
  expect(title.closest(".glass-stage")).not.toBeNull();
  expect(container.querySelector(".glass-scene-photo")).toHaveAttribute("src", "/api/photos/inside/large.jpg");
  expect(screen.getByRole("complementary", { name: "Price and booking" })).toHaveClass("glass-panel");
});

test("every other public page sits on a frosted stage over the building photo, footer included", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  const { container } = renderAt("/residences", <Route path="/residences" element={<ResidencesPage />} />);
  const heading = await screen.findByRole("heading", { level: 1 });
  expect(heading.closest(".glass-stage")).not.toBeNull();
  expect(container.querySelector(".glass-scene-fixed > .glass-scene-photo")).toHaveAttribute("src", "/photos/hero.jpg");
  expect(container.querySelector("footer")).toHaveClass("glass-panel", "glass-stage");
});

test("log in is a glass form over the building photo", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  renderAt("/login", <Route path="/login" element={<LoginPage />} />);
  const heading = await screen.findByRole("heading", { level: 1 });
  expect(heading.closest(".glass-panel")).toHaveClass("glass-strong");
  expect(document.querySelector(".glass-scene-photo")).toHaveAttribute("src", "/photos/hero.jpg");
});

test("the home page's sections share one glass sheet, with the contact form on its own", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  renderAt("/", <Route path="/" element={<LandingPage />} />);
  await screen.findByRole("list", { name: "Apartments at Manny Building" });
  const sheet = (id: string) => document.getElementById(id)!.closest(".glass-stage");
  expect(sheet("residences-title")).not.toBeNull();
  expect(sheet("about-title")).toBe(sheet("residences-title"));
  expect(sheet("location-title")).toBe(sheet("residences-title"));
  expect(sheet("contact-title")).not.toBeNull();
  expect(sheet("contact-title")).not.toBe(sheet("residences-title"));
});

test("the status page shows its card over the building photo", () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) }, "GET /api/health": { body: { status: "ok" } }, "GET /api/health/db": { body: { database: "ok" } } });
  renderAt("/status", <Route path="/status" element={<StatusPage />} />);
  expect(screen.getByRole("region", { name: "System status" })).toHaveClass("glass-panel");
  expect(document.querySelector(".glass-scene-photo")).not.toBeNull();
});

test("the home hero stays above the pinned building photo behind the sections", async () => {
  mockApi({ ...loggedOut, ...googleOff, "GET /api/listings": { body: listings(false) } });
  renderAt("/", <Route path="/" element={<LandingPage />} />);
  const hero = await screen.findByRole("heading", { level: 1, name: HERO.title });
  // The sections' photo is position: fixed, so without its own layer the hero would be painted under it.
  expect(hero.closest("header")).toHaveClass("relative", "z-10");
});

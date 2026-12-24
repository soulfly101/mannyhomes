// The site as it launches: a company website with the tenant features switched off (src/features.ts).
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../src/App";
import { AuthProvider } from "../src/auth/AuthContext";
import { features } from "../src/features";
import { asAdmin } from "./admin/fixtures";
import { AMA, googleOn, Location, loggedOut, mockApi } from "./helpers";
import { listings } from "./landing/fixtures";
import { roomListing } from "./residences/fixtures";

const visitor = { ...loggedOut, ...googleOn, "GET /api/listings": { body: listings(false) } };
const ENQUIRY = { id: 1, name: "Kofi Asante", email: "kofi@example.com", phone: "+233241234567", room_type: "2 bedroom", building: "Manny Building", message: "Can I view it on Saturday?", handled: false, created_at: "2026-12-20T10:00:00Z" };

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
        <Location />
      </AuthProvider>
    </MemoryRouter>,
  );

beforeEach(() => {
  features.tenantAccounts = false;
  Element.prototype.scrollIntoView = jest.fn();
});
afterAll(() => {
  features.tenantAccounts = true;
});

test("visitors are invited to get in touch, not to log in, sign up or book", async () => {
  mockApi(visitor);
  open("/");
  expect(await screen.findByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/#contact");
  await screen.findByRole("list", { name: "Apartments at Manny Building" });
  expect(screen.queryByRole("link", { name: /log in|sign up|book now|my bookings/i })).not.toBeInTheDocument();
  expect(document.body).not.toHaveTextContent(/MoMo|Mobile Money/);
  expect(document.getElementById("about")).not.toBeNull();
});

test("no placeholder phone number or email is shown", async () => {
  mockApi(visitor);
  const { container } = open("/");
  await screen.findByRole("list", { name: "Apartments at Manny Building" });
  expect(container.querySelector('a[href="tel:"], a[href="mailto:"]')).toBeNull();
  expect(document.body).not.toHaveTextContent("00 000 0000");
});

test("the residences list doesn't ask visitors to log in for prices", async () => {
  mockApi(visitor);
  open("/residences");
  await screen.findByRole("heading", { level: 3, name: "2 bedroom" });
  expect(screen.queryByText(/log in/i)).not.toBeInTheDocument();
});

test("a residence offers an enquiry, which fills in the contact form", async () => {
  mockApi({ ...visitor, "GET /api/listings/rooms/r2": { body: roomListing(false) } });
  open("/residences/r2");
  const aside = within(await screen.findByRole("complementary", { name: "Price and booking" }));
  expect(aside.getByText("Ask us for the price")).toBeInTheDocument();
  expect(aside.queryByRole("link", { name: "Book now" })).not.toBeInTheDocument();
  await userEvent.click(aside.getByRole("button", { name: "Ask about this apartment" }));
  await waitFor(() => expect(screen.getByLabelText("Message *")).toHaveValue("I'm interested in a 2 bedroom at Manny Building, Oyarifa."));
  // Keyboard and screen reader users land at the form too, not on the button they pressed.
  expect(document.getElementById("contact-title")).toHaveFocus();
});

test("an address that doesn't exist says so, with a way on", async () => {
  mockApi(visitor);
  open("/nowhere");
  expect(await screen.findByRole("heading", { level: 1, name: "We can't find that page" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See the apartments" })).toHaveAttribute("href", "/residences");
  expect(document.title).toBe("Page not found | Altheo Homes");
});

test("each page names its browser tab", async () => {
  mockApi({ ...visitor, "GET /api/listings/rooms/r2": { body: roomListing(false) } });
  const { unmount } = open("/residences");
  await waitFor(() => expect(document.title).toBe("Our apartments | Altheo Homes"));
  unmount();
  open("/residences/r2");
  await waitFor(() => expect(document.title).toBe("2 bedroom at Manny Building | Altheo Homes"));
});

test("the building form leaves out fees and deposits, and still saves", async () => {
  const { calls } = mockApi({ ...admin, "POST /api/admin/buildings": { status: 201, body: {} }, "GET /api/admin/buildings": { body: [] } });
  open("/admin/buildings/new");
  expect(await screen.findByLabelText("Rent per month")).toBeInTheDocument();
  expect(screen.queryByLabelText("Booking deposit")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Renting deposit")).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/sanitation/i)).not.toBeInTheDocument();
  expect(screen.getByLabelText("Show this building on the website")).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText("Building name"), "Sunny Villa");
  await userEvent.type(screen.getByLabelText("Location"), "Oyarifa");
  await userEvent.type(screen.getByLabelText("Room type"), "2 bedroom");
  await userEvent.type(screen.getByLabelText("Rent per month"), "2000");
  await userEvent.type(screen.getByLabelText("Available now"), "2");
  await userEvent.click(screen.getByRole("button", { name: /save|add building/i }));
  await waitFor(() => expect(calls.find((c) => c.key === "POST /api/admin/buildings")?.body).toMatchObject({ name: "Sunny Villa", sanitation_fee: 0 }));
});

test.each(["/register", "/onboarding", "/dashboard", "/bookings", "/book/r2", "/bills", "/repairs", "/messages"])("%s goes to the home page", async (path) => {
  mockApi(visitor);
  open(path);
  await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/));
});

test("log in is for the team only: no sign-up link or Google button", async () => {
  mockApi(visitor);
  open("/login");
  expect(await screen.findByText("For the Altheo Homes team.")).toBeInTheDocument();
  await screen.findByRole("button", { name: "Log in" });
  expect(screen.queryByText(/create an account/i)).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /google/i })).not.toBeInTheDocument();
});

test("a tenant who logs in lands on the home page", async () => {
  mockApi({ ...visitor, "POST /api/auth/login": { body: { ...AMA, needs_onboarding: true } } });
  open("/login");
  await userEvent.type(await screen.findByLabelText("Email address"), "ama@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "a-password");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
  await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/));
});

const admin = { ...asAdmin, "GET /api/listings": { body: listings(false) } };

test.each(["/admin", "/admin/tenants", "/admin/allocations"])("%s opens the enquiries, with only the website's sections in the menu", async (path) => {
  mockApi({ ...admin, "GET /api/admin/contact": { body: [ENQUIRY] } });
  open(path);
  expect(await screen.findByRole("heading", { level: 1, name: "Enquiries" })).toBeInTheDocument();
  const nav = within(screen.getByRole("navigation", { name: "Admin" }));
  expect(nav.getAllByRole("link").map((l) => l.textContent)).toEqual(["Enquiries", "Buildings", "View website"]);
});

test("each enquiry shows the message and ways to answer", async () => {
  mockApi({ ...admin, "GET /api/admin/contact": { body: [ENQUIRY, { ...ENQUIRY, id: 2, name: "Esi", phone: null, room_type: null, building: null }] } });
  open("/admin/enquiries");
  const [first, second] = await within(await screen.findByRole("list", { name: "Enquiries" })).findAllByRole("listitem");
  expect(first).toHaveTextContent("2 bedroom at Manny Building");
  expect(first).toHaveTextContent("Can I view it on Saturday?");
  expect(within(first).getByRole("link", { name: "Email kofi@example.com" })).toHaveAttribute("href", "mailto:kofi@example.com");
  expect(within(first).getByRole("link", { name: "Call +233241234567" })).toHaveAttribute("href", "tel:+233241234567");
  expect(within(second).queryByRole("link", { name: /^Call/ })).not.toBeInTheDocument();
});

test("the enquiries page says when there are none, and when they can't be loaded", async () => {
  mockApi({ ...admin, "GET /api/admin/contact": { body: [] } });
  const { unmount } = open("/admin/enquiries");
  expect(await screen.findByText(/No enquiries yet/)).toBeInTheDocument();
  unmount();
  mockApi({ ...admin, "GET /api/admin/contact": { status: 500, body: { detail: "Something broke." } } });
  open("/admin/enquiries");
  expect(await screen.findByRole("alert")).toHaveTextContent("Something broke.");
});

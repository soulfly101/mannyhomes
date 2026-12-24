import { Navigate, Route, Routes, useLocation } from "react-router";
import { AdminDashboardPage } from "./admin/AdminDashboardPage";
import { AdminLayout } from "./admin/AdminLayout";
import { AdminAgreementPage, AgreementsPage } from "./admin/AgreementsPage";
import { AgreementPage } from "./agreements/AgreementPage";
import { AllocatePage } from "./admin/AllocatePage";
import { AllocationsPage } from "./admin/AllocationsPage";
import { EnquiriesPage } from "./admin/EnquiriesPage";
import { features } from "./features";
import { BuildingFormPage } from "./admin/BuildingFormPage";
import { PhotosPage } from "./admin/PhotosPage";
import { BuildingsPage } from "./admin/BuildingsPage";
import { SignaturePage } from "./admin/SignaturePage";
import { TenantsPage } from "./admin/TenantsPage";
import { TextsPage } from "./admin/TextsPage";
import { MoveOutPage } from "./admin/MoveOutPage";
import { AdminSettingsPage } from "./admin/AdminSettingsPage";
import { TicketsPage } from "./admin/TicketsPage";
import { AdminConversationPage, AdminMessagesPage } from "./admin/MessagesPage";
import { MessagesPage, TenantConversationPage } from "./chat/MessagesPage";
import { RepairsPage } from "./tickets/RepairsPage";
import { RequireAuth } from "./auth/RequireAuth";
import { TopBar } from "./components";
import { LandingPage } from "./landing/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { RegisterPage } from "./pages/RegisterPage";
import { BillPayPage } from "./residences/BillPayPage";
import { BillsPage } from "./residences/BillsPage";
import { BookingPage } from "./residences/BookingPage";
import { BookingsPage } from "./residences/BookingsPage";
import { BookingStatusPage } from "./residences/BookingStatusPage";
import { ResidenceDetailsPage } from "./residences/ResidenceDetailsPage";
import { ResidencesPage } from "./residences/ResidencesPage";
import { TenantDashboardPage } from "./residences/TenantDashboardPage";
import { ScrollManager } from "./ScrollManager";
import { StatusPage } from "./pages/StatusPage";

/** Everything a tenant does once they have an account. Not reachable while `features.tenantAccounts` is off. */
const tenantRoutes = (
  <>
    <Route path="/book/:roomTypeId" element={<RequireAuth roles={["tenant"]}><BookingPage /></RequireAuth>} />
    <Route path="/agreements/:agreementId" element={<RequireAuth roles={["tenant"]}><AgreementPage /></RequireAuth>} />
    <Route path="/bills" element={<RequireAuth roles={["tenant"]}><BillsPage /></RequireAuth>} />
    <Route path="/bills/:billId/pay" element={<RequireAuth roles={["tenant"]}><BillPayPage /></RequireAuth>} />
    <Route path="/dashboard" element={<RequireAuth roles={["tenant"]}><TenantDashboardPage /></RequireAuth>} />
    <Route path="/repairs" element={<RequireAuth roles={["tenant"]}><RepairsPage /></RequireAuth>} />
    <Route path="/messages" element={<RequireAuth roles={["tenant"]}><MessagesPage /></RequireAuth>} />
    <Route path="/messages/:conversationId" element={<RequireAuth roles={["tenant"]}><TenantConversationPage /></RequireAuth>} />
    <Route path="/bookings" element={<RequireAuth roles={["tenant"]}><BookingsPage /></RequireAuth>} />
    <Route path="/bookings/:bookingId" element={<RequireAuth roles={["tenant"]}><BookingStatusPage /></RequireAuth>} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/onboarding" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
  </>
);

/** Old tenant links go home while tenant accounts are off. */
const TENANT_PATHS = ["/book/*", "/agreements/*", "/bills/*", "/dashboard", "/repairs", "/messages/*", "/bookings/*", "/register", "/onboarding"];

/** Admin screens for tenants, bookings and money, which go with the tenant accounts. */
const tenantAdminRoutes = (
  <>
    <Route path="/admin" element={<AdminDashboardPage />} />
    <Route path="/admin/tenants" element={<TenantsPage />} />
    <Route path="/admin/tenants/:tenancyId/move-out" element={<MoveOutPage />} />
    <Route path="/admin/tickets" element={<TicketsPage />} />
    <Route path="/admin/messages" element={<AdminMessagesPage />} />
    <Route path="/admin/messages/:conversationId" element={<AdminConversationPage />} />
    <Route path="/admin/settings" element={<AdminSettingsPage />} />
    <Route path="/admin/texts" element={<TextsPage />} />
    <Route path="/admin/agreements" element={<AgreementsPage />} />
    <Route path="/admin/agreements/:agreementId" element={<AdminAgreementPage />} />
    <Route path="/admin/signature" element={<SignaturePage />} />
    <Route path="/admin/allocations" element={<AllocationsPage />} />
    <Route path="/admin/allocations/:bookingId" element={<AllocatePage />} />
  </>
);

export function App() {
  const { pathname } = useLocation();
  return (
    <>
      <ScrollManager />
      {/* Every other page has its own header. */}
      {pathname === "/status" && <TopBar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/residences" element={<ResidencesPage />} />
        <Route path="/residences/:roomTypeId" element={<ResidenceDetailsPage />} />
        {features.tenantAccounts ? tenantRoutes : TENANT_PATHS.map((path) => <Route key={path} path={path} element={<Navigate to="/" replace />} />)}
        <Route path="/status" element={<StatusPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth roles={["admin"]}>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route path="/admin/buildings" element={<BuildingsPage />} />
          <Route path="/admin/buildings/new" element={<BuildingFormPage />} />
          <Route path="/admin/buildings/:id" element={<BuildingFormPage />} />
          <Route path="/admin/buildings/:id/photos" element={<PhotosPage />} />
          <Route path="/admin/enquiries" element={<EnquiriesPage />} />
          {features.tenantAccounts ? tenantAdminRoutes : <Route path="/admin/*" element={<Navigate to="/admin/enquiries" replace />} />}
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

import { useScenePhoto } from "../residences/scenePhoto";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ApiError } from "../api";
import { useAuth } from "../auth/AuthContext";
import { features } from "../features";
import { usePageTitle } from "@/lib/title";
import { safeNext } from "../auth/safeNext";
import { SignInPage } from "@/components/ui/sign-in";
import { AuthBrand, startGoogleSignIn } from "./AuthBrand";

const GOOGLE_ERRORS: Record<string, string> = {
  google: "Google sign-in didn't work. Try again, or log in with your email.",
  google_cancelled: "Google sign-in was cancelled.",
};

export function LoginPage() {
  // The owner's own building photo once uploaded, else the stock one (DESIGN.md → Glass).
  const photo = useScenePhoto();
  usePageTitle("Log in");
  const { login, googleEnabled } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [error, setError] = useState(GOOGLE_ERRORS[params.get("error") ?? ""] ?? "");
  const [busy, setBusy] = useState(false);

  const onSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const user = await login(email, password);
      // People with nowhere particular to go land on their dashboard.
      const dashboard = !features.tenantAccounts && user.role !== "admin" ? "/" : user.role === "tenant" ? "/dashboard" : user.role === "admin" ? "/admin" : next;
      const target = params.get("next") ? next : dashboard;
      navigate(features.tenantAccounts && user.needs_onboarding ? `/onboarding?next=${encodeURIComponent(target)}` : target, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  return (
    <SignInPage
      brand={<AuthBrand />}
      heroImageSrc={photo}
      error={error}
      busy={busy}
      onSignIn={onSignIn}
      title={features.tenantAccounts ? undefined : "Team log in"}
      description={features.tenantAccounts ? undefined : "For the Altheo Homes team."}
      onGoogleSignIn={features.tenantAccounts && googleEnabled ? () => startGoogleSignIn(next) : undefined}
      onCreateAccount={features.tenantAccounts ? () => navigate(`/register?next=${encodeURIComponent(next)}`) : undefined}
    />
  );
}

import { Link } from "react-router";

/** "Altheo Homes" wordmark linking home, shown above the sign-in/sign-up forms. */
export function AuthBrand() {
  return (
    <Link to="/" className="inline-flex min-h-11 items-center text-lg font-bold tracking-tight text-foreground no-underline hover:text-primary">
      Altheo Homes
    </Link>
  );
}

export const startGoogleSignIn = (next: string) => {
  window.location.assign(`/api/auth/google/start?next=${encodeURIComponent(next)}`);
};

import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { features } from "../features";
import { Button } from "./Button";
import { UserInitials } from "./UserInitials";

/** Glass top bar (DESIGN.md → Navigation): name on the left, account actions on the right. */
export function TopBar() {
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  const onLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="wrap topbar-wrap">
      <div className="glass-panel topbar">
        <Link to="/" className="topbar-logo">
          Altheo Homes
        </Link>
        {user?.role === "admin" && (
          <nav className="topbar-nav" aria-label="Admin">
            <NavLink to="/admin/buildings" className="topbar-link">
              Buildings
            </NavLink>
            <NavLink to={features.tenantAccounts ? "/admin/allocations" : "/admin/enquiries"} className="topbar-link">
              {features.tenantAccounts ? "Allocations" : "Enquiries"}
            </NavLink>
          </nav>
        )}
        {user === undefined ? null : user ? (
          <div className="topbar-actions">
            <UserInitials name={user.name} className="bg-primary text-primary-foreground" />
            <Button variant="secondary" busy={busy} onClick={onLogout}>
              Log out
            </Button>
          </div>
        ) : !features.tenantAccounts ? null : (
          <div className="topbar-actions">
            <Link to="/login" className="btn btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary">
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

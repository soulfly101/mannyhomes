import { Link } from "react-router";
import { BRAND, FOOTER_LINKS } from "./content";
import { sectionClass } from "./parts";

export function Footer() {
  return (
    <footer className="glass-panel glass-stage rounded-none border-x-0 border-b-0">
      <div className={`${sectionClass} flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between`}>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {BRAND.name}
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <Link to={l.href} className="inline-flex min-h-11 items-center text-sm font-semibold text-foreground hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

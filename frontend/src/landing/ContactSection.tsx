import { ContactForm } from "./ContactForm";
import { CONTACT } from "./content";
import type { Residence } from "../residences/data";

/** Where every "contact" link and "Ask about this apartment" lead: the form, on its own glass panel. */
export function ContactSection({ residences, enquiry }: { residences: Residence[]; enquiry: Residence | null }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto w-full max-w-6xl scroll-mt-24 px-2 pb-6 sm:px-4 md:pb-10">
      <div className="glass-panel glass-stage grid gap-6 px-4 py-8 sm:px-6 md:py-12 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <div>
          <h2 id="contact-title" tabIndex={-1} className="text-3xl font-bold leading-tight tracking-tight focus:outline-none md:text-4xl">
            {CONTACT.title}
          </h2>
          <p className="mt-3 max-w-prose text-muted-foreground">{CONTACT.lead}</p>
          {(CONTACT.phone || CONTACT.email) && (
            <div className="mt-4 flex flex-col items-start">
              {CONTACT.phone && (
                <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center font-semibold hover:underline">
                  {CONTACT.phone}
                </a>
              )}
              {CONTACT.email && (
                <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 items-center font-semibold hover:underline">
                  {CONTACT.email}
                </a>
              )}
            </div>
          )}
        </div>
        <ContactForm residences={residences} enquiry={enquiry} />
      </div>
    </section>
  );
}

/** Scrolls to the form and moves keyboard and screen reader focus there, without opening a phone's keyboard. */
export function goToContact() {
  document.getElementById("contact")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  document.getElementById("contact-title")?.focus({ preventScroll: true });
}

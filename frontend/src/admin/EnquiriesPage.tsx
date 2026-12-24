import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../api";
import { Reveal } from "../components/Reveal";
import { FormError } from "@/components/ui/sign-in";
import { timeAgo } from "../format";
import { buttonClass, outlineButtonClass, sectionClass } from "../landing/parts";

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  room_type: string | null;
  building: string | null;
  message: string;
  created_at: string;
}

/** Messages from the website's contact form (/admin/enquiries), newest first, with ways to answer. */
export function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiFetch<Enquiry[]>("/api/admin/contact")
      .then(setEnquiries)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Couldn't load the enquiries. Try again."));
  }, []);

  return (
    <main className={`${sectionClass} py-8 md:py-10`}>
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Enquiries</h1>
      <p className="mt-2 text-muted-foreground">Messages people send from the website, newest first.</p>
      {error && (
        <div className="mt-6">
          <FormError>{error}</FormError>
        </div>
      )}
      {!enquiries && !error && <p className="mt-6 text-muted-foreground">Loading enquiries…</p>}
      {enquiries?.length === 0 && (
        <p className="mt-8 rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">No enquiries yet. They appear here when someone uses the contact form.</p>
      )}
      {enquiries && enquiries.length > 0 && (
        <ul className="mt-8 grid gap-4" aria-label="Enquiries">
          {enquiries.map((q, i) => (
            <Reveal as="li" key={q.id} delay={Math.min(i, 5) * 60} className="glass-panel p-5">
              <h2 className="text-xl font-bold tracking-tight">{q.name}</h2>
              <p className="text-sm text-muted-foreground">
                {q.room_type && `${q.room_type}${q.building ? ` at ${q.building}` : ""} · `}
                {timeAgo(q.created_at)}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words">{q.message}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={`mailto:${q.email}`} className={`${buttonClass} max-w-full break-all`}>
                  Email {q.email}
                </a>
                {q.phone && (
                  <a href={`tel:${q.phone}`} className={outlineButtonClass}>
                    Call {q.phone}
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </ul>
      )}
    </main>
  );
}

import { useEffect, useState } from "react";
import { checkHealth, type Status } from "../api";
import { useAuth } from "../auth/AuthContext";
import { Card, StatusPill, type Tone } from "../components";
import { GlassScene } from "@/components/ui/glass-scene";
import { usePageTitle } from "@/lib/title";
import { useScenePhoto } from "../residences/scenePhoto";

const SHOWN: Record<Status, { label: string; tone: Tone }> = {
  checking: { label: "Checking…", tone: "neutral" },
  ok: { label: "OK", tone: "ok" },
  error: { label: "Not reachable", tone: "danger" },
};

function StatusRow({ name, status }: { name: string; status: Status }) {
  const { label, tone } = SHOWN[status];
  return (
    <li className="status-row">
      <span>{name}</span>
      <StatusPill status={status} tone={tone} label={label} />
    </li>
  );
}

/** System status: whether the API and database are reachable. */
export function StatusPage() {
  usePageTitle("System status");
  const { user } = useAuth();
  const [api, setApi] = useState<Status>("checking");
  const [db, setDb] = useState<Status>("checking");
  const photo = useScenePhoto();

  useEffect(() => {
    checkHealth("/api/health", "status").then(setApi);
    checkHealth("/api/health/db", "database").then(setDb);
  }, []);

  return (
    <GlassScene photo={photo} fixed className="min-h-dvh">
      <main className="wrap status-page">
        <Card as="section" className="rise" aria-labelledby="status-title">
          <h1 id="status-title">System status</h1>
          <p className="muted">{user ? `Logged in as ${user.name}.` : "Not logged in."}</p>
          <ul aria-label="System status" className="status-list">
            <StatusRow name="API" status={api} />
            <StatusRow name="Database" status={db} />
          </ul>
        </Card>
      </main>
    </GlassScene>
  );
}

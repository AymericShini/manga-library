import { useCallback, useEffect, useState } from "react";

type State = "loading" | "loaded" | "error";

export function PublicPage() {
  const [state, setState] = useState<State>("loading");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const response = await fetch("/api/public/list", { cache: "no-store" });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      await response.json();
      setState("loaded");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="page">
      <header className="page-header">
        <h1>Manga Library</h1>
      </header>
      {state === "loading" && (
        <p className="status" role="status">
          Loading…
        </p>
      )}
      {state === "loaded" && (
        <div className="panel">
          <p className="empty">There is no public list here.</p>
        </div>
      )}
      {state === "error" && (
        <div className="notice" role="alert">
          <p>Error: This page could not be loaded. Try again later.</p>
          <button type="button" onClick={() => void load()}>
            Retry
          </button>
        </div>
      )}
    </main>
  );
}

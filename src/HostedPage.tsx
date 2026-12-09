import { useEffect, useState } from "react";
import { UnknownInstallerError, type SpruceApi } from "./api/SpruceApi";
import { InstallerHeader } from "./components/InstallerHeader";
import { SolarEstimator } from "./components/SolarEstimator";
import type { InstallerConfig } from "./domain/types";
import { readTracking } from "./lib/tracking";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; config: InstallerConfig }
  | { status: "error"; reason: "unknown-installer" | "network" };

/** Hosted entry point: /:slug?source=google. Looks up the config, then mounts the component full page. */
export function HostedPage({ slug, api }: { slug: string; api: SpruceApi }) {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const tracking = readTracking(window.location.search);

  useEffect(() => {
    let cancelled = false;
    api
      .getInstaller(slug)
      .then((config) => !cancelled && setLoad({ status: "ready", config }))
      .catch((err) => !cancelled && setLoad({ status: "error", reason: err instanceof UnknownInstallerError ? "unknown-installer" : "network" }));
    return () => {
      cancelled = true;
    };
  }, [api, slug]);

  useEffect(() => {
    if (load.status === "ready") document.title = `Solar estimate · ${load.config.name}`;
  }, [load]);

  return (
    <div className="sp-root page">
      {load.status === "loading" && <p className="page-message muted" role="status">Loading the estimator...</p>}
      {load.status === "error" && (
        <div className="page-message">
          <h1 className="heading-lg">This estimator isn't set up</h1>
          <p className="body-sm muted">
            {load.reason === "unknown-installer"
              ? "We couldn't find an installer at this address. Check the link you were given."
              : "We couldn't load the estimator. Check your connection and try again."}
          </p>
        </div>
      )}
      {load.status === "ready" && (
        <>
          <InstallerHeader config={load.config} />
          <main>
            <div className="intro">
              <h1 className="display-lg">
                Is solar worth it <span className="sp-hl">for your home?</span>
              </h1>
              <p className="body-lg muted">Answer three questions for an instant estimate of cost, savings and payback. No sign-up.</p>
            </div>
            <SolarEstimator config={load.config} api={api} source={tracking.source} utm={tracking.utm} />
          </main>
        </>
      )}
      <footer className="powered">Powered by Spruce</footer>
    </div>
  );
}

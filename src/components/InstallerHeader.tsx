import { useState } from "react";
import type { InstallerConfig } from "../domain/types";

/** Installer identity is logo + name only; everything else is the Spruce design system. */
export function InstallerHeader({ config }: { config: InstallerConfig }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = config.logoUrl && !logoFailed;
  return (
    <header className="installer-header">
      <div className="brand">
        {showLogo ? (
          <img className="brand-logo" src={config.logoUrl} alt={config.name} onError={() => setLogoFailed(true)} />
        ) : (
          <span className="brand-wordmark" title={config.name}>
            {config.name}
          </span>
        )}
      </div>
      <span className="sp-badge sp-badge--brand">Solar estimate</span>
    </header>
  );
}

import installers from "../data/installers.json";
import type { InstallerConfig, Lead } from "../domain/types";
import { UnknownInstallerError, type SpruceApi } from "./SpruceApi";

type Options = {
  /** Simulated network delay in ms. */
  delayMs?: number;
  /** Make submitLead fail, to demo the error state (?simulate=fail). */
  failLeads?: boolean;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Prototype SpruceApi: installers.json stands in for GET /installers/:id, leads go to the console. */
export function createLocalApi({ delayMs = 600, failLeads = false }: Options = {}): SpruceApi {
  const all = installers as InstallerConfig[];
  return {
    async getInstaller(idOrSlug) {
      await wait(delayMs / 2);
      const found = all.find((i) => i.id === idOrSlug || i.slug === idOrSlug);
      if (!found) throw new UnknownInstallerError(idOrSlug);
      return found;
    },
    async submitLead(lead: Lead) {
      await wait(delayMs);
      if (failLeads) throw new Error("Simulated network failure");
      const leadId = `lead_${Math.random().toString(36).slice(2, 10)}`;
      console.info("[SpruceApi] POST /leads", { leadId, ...lead });
      return { leadId };
    },
    /** Reverse lookup via postcodes.io (free, UK only). In production this goes through Spruce, not straight to a third party. */
    async postcodeNear(latitude, longitude) {
      const res = await fetch(`https://api.postcodes.io/postcodes?lat=${latitude}&lon=${longitude}&limit=1`);
      if (!res.ok) throw new Error(`Postcode lookup failed: ${res.status}`);
      const body: { result: { postcode: string }[] | null } = await res.json();
      return body.result?.[0]?.postcode;
    },
  };
}

export const demoInstallers = installers as InstallerConfig[];

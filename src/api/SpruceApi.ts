import type { InstallerConfig, Lead } from "../domain/types";

/** The only door to the outside world. Swap the implementation, not the UI. */
export interface SpruceApi {
  getInstaller(idOrSlug: string): Promise<InstallerConfig>; // GET /installers/:id
  submitLead(lead: Lead): Promise<{ leadId: string }>; // POST /leads
  postcodeNear(latitude: number, longitude: number): Promise<string | undefined>; // GET /postcodes/nearest?lat=&lng=
}

export class UnknownInstallerError extends Error {
  constructor(idOrSlug: string) {
    super(`No installer found for "${idOrSlug}"`);
    this.name = "UnknownInstallerError";
  }
}

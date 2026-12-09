import installers from "../data/installers.json";
import type { EstimateInput, InstallerConfig } from "../domain/types";

export const acme = installers[0] as InstallerConfig;

export const baseInput: EstimateInput = {
  postcode: "BS1 4DJ",
  monthlyKwh: 225,
  usageEntry: "kwh",
  roofDirection: "south",
  coverage: 1,
};

import { useState } from "react";
import type { SpruceApi } from "../api/SpruceApi";

type Status = "idle" | "locating" | "found" | "error";

/** "Use my location": browser coordinates, then the nearest postcode via the api. Only runs when the homeowner asks. */
export function useCurrentPostcode(api: SpruceApi, onFound: (postcode: string) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>();
  const supported = typeof navigator !== "undefined" && "geolocation" in navigator;

  const fail = (message: string) => {
    setStatus("error");
    setError(message);
  };

  const locate = () => {
    if (!supported || status === "locating") return;
    setStatus("locating");
    setError(undefined);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const postcode = await api.postcodeNear(coords.latitude, coords.longitude);
          if (!postcode) return fail("We couldn't find a UK postcode where you are. Type yours in instead.");
          onFound(postcode);
          setStatus("found");
        } catch {
          fail("We couldn't look up your postcode just now. Type it in instead.");
        }
      },
      (err) =>
        fail(
          err.code === err.PERMISSION_DENIED
            ? "Location access is turned off. Type your postcode instead."
            : "We couldn't find your location. Type your postcode instead.",
        ),
      { timeout: 10_000, maximumAge: 10 * 60_000 },
    );
  };

  /** Back to idle when the homeowner edits the postcode themselves. */
  const reset = () => {
    if (status !== "idle") setStatus("idle");
    setError(undefined);
  };

  return { supported, status, error, locate, reset };
}

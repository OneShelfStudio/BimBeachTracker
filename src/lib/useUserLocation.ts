"use client";

import { useCallback, useEffect, useState } from "react";
import { ACTIVE_ISLAND } from "./islandConfig";
import { haversineDistanceKm } from "./pivot";

export type LocationStatus =
  | "idle"
  | "locating"
  | "granted_local"
  | "granted_remote"
  | "denied";

export interface UserCoords {
  lat: number;
  lon: number;
}

const COORDS_STORAGE_KEY = "bim_user_coords_v1";
const DISMISS_STORAGE_KEY = "bim_loc_prompt_dismissed_v1";

function isWithinActiveIsland(lat: number, lon: number): boolean {
  const distKm = haversineDistanceKm(
    lat,
    lon,
    ACTIVE_ISLAND.center.lat,
    ACTIVE_ISLAND.center.lon
  );
  return distKm <= ACTIVE_ISLAND.maxLocalRadiusKm;
}

export function useUserLocation() {
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [coords, setCoords] = useState<UserCoords | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const applyResolvedCoords = useCallback((lat: number, lon: number) => {
    const nextCoords: UserCoords = { lat, lon };
    const local = isWithinActiveIsland(lat, lon);
    setCoords(nextCoords);
    setStatus(local ? "granted_local" : "granted_remote");
    try {
      sessionStorage.setItem(COORDS_STORAGE_KEY, JSON.stringify(nextCoords));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const requestLocation = useCallback(
    (silent = false) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        if (!silent) setStatus("denied");
        return;
      }

      setStatus("locating");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          applyResolvedCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          setCoords(null);
          setStatus("denied");
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 120000,
        }
      );
    },
    [applyResolvedCoords]
  );

  const dismissPrompt = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      if (sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
        setDismissed(true);
      }
      const cachedRaw = sessionStorage.getItem(COORDS_STORAGE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as UserCoords;
        if (typeof parsed?.lat === "number" && typeof parsed?.lon === "number") {
          applyResolvedCoords(parsed.lat, parsed.lon);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((res) => {
          if (res.state === "granted") {
            requestLocation(true);
          } else if (res.state === "denied") {
            setStatus("denied");
          }
        })
        .catch(() => {});
    }
  }, [applyResolvedCoords, requestLocation]);

  return {
    status,
    coords,
    isLocal: status === "granted_local",
    isRemote: status === "granted_remote",
    showSoftPrompt: status === "idle" && !dismissed,
    requestLocation,
    dismissPrompt,
    applyResolvedCoords,
  };
}

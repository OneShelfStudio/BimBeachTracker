import type { CoastSector } from "./beaches";

export interface IslandConfig {
  id: string;
  name: string;
  shortCode: string;
  brandName: string;
  baseUrl: string;
  timezone: string;
  center: { lat: number; lon: number };
  maxLocalRadiusKm: number;
  bounds: { latMin: number; latMax: number; lonMin: number; lonMax: number };
  roadWindingFactor: number;
  avgDriveKmh: number;
  coastOrder: CoastSector[];
  coastForecastCoords: { coast: CoastSector; lat: number; lon: number }[];
  tideSourceUrl: string;
}

export const BARBADOS_ISLAND_CONFIG: IslandConfig = {
  id: "barbados",
  name: "Barbados",
  shortCode: "BIM",
  brandName: "BIM Beach Tracker",
  baseUrl: "https://www.bimbeachtracker.com",
  timezone: "America/Barbados",
  center: { lat: 13.1939, lon: -59.5432 },
  maxLocalRadiusKm: 60,
  bounds: {
    latMin: 13.032,
    latMax: 13.342,
    lonMin: -59.662,
    lonMax: -59.408,
  },
  roadWindingFactor: 1.35,
  avgDriveKmh: 36,
  coastOrder: ["West", "South", "East/Southeast", "North"],
  coastForecastCoords: [
    { coast: "South", lat: 13.045, lon: -59.565 },
    { coast: "West", lat: 13.175, lon: -59.655 },
    { coast: "East/Southeast", lat: 13.185, lon: -59.435 },
    { coast: "North", lat: 13.345, lon: -59.615 },
  ],
  tideSourceUrl: "https://www.tidetime.org/caribbean/barbados.htm",
};

export const ACTIVE_ISLAND: IslandConfig = BARBADOS_ISLAND_CONFIG;

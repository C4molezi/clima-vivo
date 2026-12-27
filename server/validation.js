export function normalizeCity(value) {
  if (typeof value !== "string") return null;

  const city = value.trim().replace(/\s+/g, " ");
  return city.length > 0 && city.length <= 100 ? city : null;
}

export function parseCoordinates(query) {
  const { lat: rawLatitude, lon: rawLongitude } = query;

  if (
    typeof rawLatitude !== "string" ||
    typeof rawLongitude !== "string" ||
    rawLatitude.trim() === "" ||
    rawLongitude.trim() === ""
  ) {
    return null;
  }

  const lat = Number(rawLatitude);
  const lon = Number(rawLongitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return null;
  }

  return { lat, lon };
}

export class ValidationError extends Error {
  constructor(message, code = "INVALID_PARAMETERS") {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
    this.code = code;
  }
}

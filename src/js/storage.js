const STORAGE_KEYS = {
  theme: "clima-vivo-theme",
  history: "clima-vivo-history",
  favorites: "clima-vivo-favorites"
};

function readValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writeValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A aplicação continua utilizável mesmo quando o armazenamento está bloqueado.
  }
}

export function getSavedTheme() {
  try {
    const theme = localStorage.getItem(STORAGE_KEYS.theme);
    return theme === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // Preferência não persistida; o tema continua aplicado nesta sessão.
  }
}

export function getHistory() {
  const history = readValue(STORAGE_KEYS.history, []);
  return Array.isArray(history) ? history : [];
}

export function getFavorites() {
  const favorites = readValue(STORAGE_KEYS.favorites, []);
  return Array.isArray(favorites) ? favorites : [];
}

export function createPlaceRecord(place) {
  const latitude = Number(place.lat);
  const longitude = Number(place.lon);
  const country = place.country || "";

  return {
    id: latitude.toFixed(3) + ":" + longitude.toFixed(3) + ":" + country,
    name: place.name || "Localização",
    state: place.state || "",
    country,
    lat: latitude,
    lon: longitude
  };
}

export function addToHistory(place) {
  const record = createPlaceRecord(place);
  const history = [record, ...getHistory().filter((item) => item.id !== record.id)].slice(0, 6);
  writeValue(STORAGE_KEYS.history, history);
  return history;
}

export function toggleFavorite(place) {
  const record = createPlaceRecord(place);
  const favorites = getFavorites();
  const exists = favorites.some((item) => item.id === record.id);

  const updated = exists
    ? favorites.filter((item) => item.id !== record.id)
    : [record, ...favorites].slice(0, 20);

  writeValue(STORAGE_KEYS.favorites, updated);
  return { favorites: updated, isFavorite: !exists };
}

export function isFavorite(place) {
  const record = createPlaceRecord(place);
  return getFavorites().some((item) => item.id === record.id);
}

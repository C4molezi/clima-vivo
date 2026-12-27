const WEATHER_ICONS = {
  Clear: "☀️",
  Clouds: "☁️",
  Rain: "🌧️",
  Drizzle: "🌦️",
  Thunderstorm: "⛈️",
  Snow: "❄️",
  Mist: "🌫️",
  Smoke: "🌫️",
  Haze: "🌫️",
  Dust: "🌫️",
  Fog: "🌫️",
  Sand: "🌫️",
  Ash: "🌫️",
  Squall: "💨",
  Tornado: "🌪️"
};

const AIR_QUALITY_LABELS = {
  1: { label: "Boa", description: "Qualidade do ar considerada boa." },
  2: { label: "Razoável", description: "Pessoas sensíveis podem sentir efeitos leves." },
  3: { label: "Moderada", description: "Pessoas sensíveis devem reduzir esforço prolongado ao ar livre." },
  4: { label: "Ruim", description: "Recomenda-se limitar atividades prolongadas ao ar livre." },
  5: { label: "Muito ruim", description: "Evite atividades físicas ao ar livre." }
};

function shiftedDate(timestamp, timezoneOffset = 0) {
  return new Date((timestamp + timezoneOffset) * 1000);
}

function dateKey(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

export function getLocalDateKey(timestamp, timezoneOffset = 0) {
  return dateKey(shiftedDate(timestamp, timezoneOffset));
}

export function getWeatherPresentation(weather = {}) {
  const description = typeof weather.description === "string" && weather.description.trim()
    ? weather.description.trim().replace(/^./u, (character) => character.toLocaleUpperCase("pt-BR"))
    : "Condição indisponível";

  return {
    description,
    icon: WEATHER_ICONS[weather.main] || "🌡️"
  };
}

export function formatLocalTimestamp(timestamp, timezoneOffset = 0, options = {}) {
  return new Intl.DateTimeFormat("pt-BR", {
    ...options,
    timeZone: "UTC"
  }).format(shiftedDate(timestamp, timezoneOffset));
}

export function buildDailyForecast(items, timezoneOffset = 0, limit = 5) {
  if (!Array.isArray(items)) return [];

  const groups = new Map();

  for (const item of [...items].sort((a, b) => a.dt - b.dt)) {
    if (!Number.isFinite(item.dt) || !Number.isFinite(item.main?.temp)) continue;

    const key = getLocalDateKey(item.dt, timezoneOffset);

    if (!groups.has(key)) {
      groups.set(key, []);
    }

    groups.get(key).push(item);
  }

  return [...groups.entries()].slice(0, limit).map(([key, dayItems]) => {
    const temperatures = dayItems.map((item) => item.main.temp);
    const representative = dayItems.reduce((best, item) => {
      const hour = shiftedDate(item.dt, timezoneOffset).getUTCHours();
      const bestHour = shiftedDate(best.dt, timezoneOffset).getUTCHours();

      return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? item : best;
    });

    return {
      dateKey: key,
      date: new Date(key + "T12:00:00.000Z"),
      min: Math.min(...temperatures),
      max: Math.max(...temperatures),
      representative
    };
  });
}

export function buildHourlyForecast(items, timezoneOffset = 0, now = Date.now() / 1000, limit = 8) {
  if (!Array.isArray(items)) return [];

  const futureItems = items
    .filter((item) => Number.isFinite(item.dt) && Number.isFinite(item.main?.temp) && item.dt >= now)
    .sort((a, b) => a.dt - b.dt);

  const selectedItems = (futureItems.length ? futureItems : items)
    .slice(0, limit);

  return selectedItems.map((item) => ({
    timestamp: item.dt,
    hour: formatLocalTimestamp(item.dt, timezoneOffset, {
      hour: "2-digit",
      minute: "2-digit"
    }),
    temperature: item.main.temp,
    weather: item.weather?.[0] || {}
  }));
}

export function getAirQualityPresentation(index) {
  return AIR_QUALITY_LABELS[index] || {
    label: "Indisponível",
    description: "Não foi possível consultar a qualidade do ar."
  };
}

export function getWindDirection(degrees) {
  if (!Number.isFinite(degrees)) return "—";

  const directions = [
    "Norte", "Nordeste", "Leste", "Sudeste",
    "Sul", "Sudoeste", "Oeste", "Noroeste"
  ];

  return directions[Math.round(degrees / 45) % 8];
}

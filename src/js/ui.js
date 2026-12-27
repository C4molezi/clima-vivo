import { renderTemperatureChart } from "./chart.js";
import {
  buildDailyForecast,
  buildHourlyForecast,
  formatLocalTimestamp,
  getAirQualityPresentation,
  getLocalDateKey,
  getWeatherPresentation,
  getWindDirection
} from "./weather.js";

const element = (id) => document.getElementById(id);

export function setStatus(message, isError = false) {
  const status = element("status");
  status.textContent = message;
  status.classList.toggle("error", isError);
}

export function setBusy(isBusy) {
  const button = element("searchButton");
  button.disabled = isBusy;
  button.textContent = isBusy ? "Buscando..." : "Buscar ↗";
  element("locationButton").disabled = isBusy;
}

export function renderCityOptions(cities) {
  const select = element("citySelect");
  select.replaceChildren();

  cities.forEach((city, index) => {
    const option = document.createElement("option");
    const parts = [city.name, city.state, city.country].filter(Boolean);
    option.value = String(index);
    option.textContent = [...new Set(parts)].join(", ");
    select.append(option);
  });

  element("cityPicker").hidden = cities.length <= 1;
}

function createForecastCard(day, todayKey, index) {
  const card = document.createElement("article");
  card.className = "forecast-day";

  const name = document.createElement("p");
  name.className = "day-name";
  name.textContent = day.dateKey === todayKey
    ? "Hoje"
    : new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      timeZone: "UTC"
    }).format(day.date);

  const presentation = getWeatherPresentation(day.representative.weather?.[0]);
  const icon = document.createElement("div");
  icon.className = "day-icon";
  icon.setAttribute("role", "img");
  icon.setAttribute("aria-label", presentation.description);
  icon.textContent = presentation.icon;

  const temperatures = document.createElement("p");
  temperatures.className = "day-temps";
  temperatures.textContent = Math.round(day.max) + "°";

  const minimum = document.createElement("span");
  minimum.className = "day-low";
  minimum.textContent = Math.round(day.min) + "°";
  temperatures.append(minimum);

  card.append(name, icon, temperatures);
  return card;
}

function renderDailyForecast(list, timezoneOffset, currentTimestamp) {
  const container = element("forecastList");
  container.replaceChildren();

  const days = buildDailyForecast(list, timezoneOffset, 5);
  const todayKey = getLocalDateKey(currentTimestamp, timezoneOffset);

  days.forEach((day, index) => {
    container.append(createForecastCard(day, todayKey, index));
  });

  if (days.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "Previsão indisponível no momento.";
    container.append(message);
  }
}

function renderHourlyForecast(list, timezoneOffset) {
  const container = element("hourlyForecast");
  container.replaceChildren();

  const hours = buildHourlyForecast(list, timezoneOffset);
  hours.forEach((hour) => {
    const presentation = getWeatherPresentation(hour.weather);
    const card = document.createElement("article");
    card.className = "hourly-card";

    const time = document.createElement("p");
    time.className = "hourly-time";
    time.textContent = hour.hour;

    const icon = document.createElement("span");
    icon.className = "hourly-icon";
    icon.textContent = presentation.icon;
    icon.setAttribute("aria-hidden", "true");

    const temperature = document.createElement("strong");
    temperature.textContent = Math.round(hour.temperature) + "°";

    const description = document.createElement("span");
    description.className = "sr-only";
    description.textContent = presentation.description;

    card.append(time, icon, temperature, description);
    container.append(card);
  });

  renderTemperatureChart(element("temperatureChart"), hours);
}

export function renderWeather(place, current, forecast, airQuality) {
  const timezoneOffset = Number(current.timezone ?? forecast.city?.timezone ?? 0);
  const weather = getWeatherPresentation(current.weather?.[0]);
  const locationParts = [place.name, place.state, place.country].filter(Boolean);

  element("cityName").textContent = [...new Set(locationParts)].join(", ");
  element("localDate").textContent = formatLocalTimestamp(
    current.dt,
    timezoneOffset,
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit"
    }
  );

  element("weatherIcon").textContent = weather.icon;
  element("weatherIcon").setAttribute("aria-label", weather.description);
  element("temperature").textContent = Math.round(current.main?.temp ?? 0);
  element("description").textContent = weather.description;
  element("feelsLike").textContent = "Sensação de " + Math.round(current.main?.feels_like ?? 0) + "°C";
  element("humidity").textContent = (current.main?.humidity ?? "—") + "%";
  element("wind").textContent = Math.round((current.wind?.speed ?? 0) * 3.6) + " km/h";
  element("windGust").textContent = Number.isFinite(current.wind?.gust)
    ? Math.round(current.wind.gust * 3.6) + " km/h"
    : "—";
  element("windDirection").textContent = getWindDirection(current.wind?.deg);
  element("precipitation").textContent = (
    (current.rain?.["1h"] ?? 0) + (current.snow?.["1h"] ?? 0)
  ).toFixed(1) + " mm";
  element("clouds").textContent = (current.clouds?.all ?? "—") + "%";

  element("updatedAt").textContent = "Atualizado às " + formatLocalTimestamp(
    current.dt,
    timezoneOffset,
    { hour: "2-digit", minute: "2-digit" }
  );

  const aqi = airQuality?.list?.[0]?.main?.aqi;
  const air = getAirQualityPresentation(aqi);
  element("airQuality").textContent = air.label;
  element("airQuality").title = air.description;

  element("weatherPanel").classList.remove("hidden");
  renderDailyForecast(forecast.list, timezoneOffset, current.dt);
  renderHourlyForecast(forecast.list, timezoneOffset);
}

export function renderSavedPlaces(container, places, emptyMessage) {
  container.replaceChildren();

  if (places.length === 0) {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = emptyMessage;
    container.append(empty);
    return;
  }

  places.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "saved-place";
    button.dataset.placeId = place.id;
    button.textContent = [place.name, place.state, place.country]
      .filter(Boolean)
      .join(", ");
    container.append(button);
  });
}

export function updateFavoriteButton(isSaved) {
  const button = element("favoriteButton");
  button.textContent = isSaved ? "★ Cidade favorita" : "☆ Favoritar cidade";
  button.setAttribute("aria-pressed", String(isSaved));
}

export function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  element("themeIcon").textContent = isDark ? "☼" : "☾";
  element("themeText").textContent = isDark ? "Tema claro" : "Tema escuro";
  element("themeToggle").setAttribute(
    "aria-label",
    isDark ? "Ativar tema claro" : "Ativar tema escuro"
  );
  document.querySelector('meta[name="theme-color"]').content =
    isDark ? "#10131f" : "#f1f3f8";
}

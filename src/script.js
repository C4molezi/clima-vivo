import 'dotenv/config';

function getRequiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
}

export const config = {
  geminiApiKey: getRequiredEnv('GEMINI_API_KEY'),
};

const form = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");
const statusMessage = document.querySelector("#status");
const weatherPanel = document.querySelector("#weatherPanel");
const themeToggle = document.querySelector("#themeToggle");

const weatherDescriptions = {
  0: ["Céu limpo", "☀️"], 1: ["Predominantemente limpo", "🌤️"],
  2: ["Parcialmente nublado", "⛅"], 3: ["Nublado", "☁️"],
  45: ["Nevoeiro", "🌫️"], 48: ["Nevoeiro com geada", "🌫️"],
  51: ["Garoa leve", "🌦️"], 53: ["Garoa moderada", "🌦️"],
  55: ["Garoa intensa", "🌧️"], 56: ["Garoa congelante leve", "🌧️"],
  57: ["Garoa congelante intensa", "🌧️"], 61: ["Chuva fraca", "🌦️"],
  63: ["Chuva moderada", "🌧️"], 65: ["Chuva forte", "🌧️"],
  66: ["Chuva congelante fraca", "🌧️"], 67: ["Chuva congelante forte", "🌧️"],
  71: ["Neve fraca", "🌨️"], 73: ["Neve moderada", "🌨️"],
  75: ["Neve intensa", "❄️"], 77: ["Grãos de neve", "🌨️"],
  80: ["Pancadas de chuva fracas", "🌦️"], 81: ["Pancadas de chuva moderadas", "🌧️"],
  82: ["Pancadas de chuva fortes", "⛈️"], 85: ["Pancadas de neve fracas", "🌨️"],
  86: ["Pancadas de neve fortes", "❄️"], 95: ["Trovoada", "⛈️"],
  96: ["Trovoada com granizo", "⛈️"], 99: ["Trovoada forte com granizo", "⛈️"]
};

function weatherInfo(code) {
  return weatherDescriptions[code] || ["Condição indisponível", "🌡️"];
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function formatDate(dateString, options) {
  return new Intl.DateTimeFormat("pt-BR", options).format(new Date(dateString));
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Não foi possível consultar os dados meteorológicos.");
  return response.json();
}

async function searchCity(city) {
  const url = new URL(config.geminiApiKey);
  url.search = new URLSearchParams({
    name: city, count: "8", language: "pt", format: "json"
  });
  const data = await getJson(url);
  if (!data.results?.length) throw new Error("Cidade não encontrada. Confira a escrita e tente novamente.");

  // Prioriza resultados no Brasil quando houver cidades homônimas.
  const results = data.results;
  const match = results.find(place => place.country_code === "BR") || results[0];
  return match;
}

async function getWeather(place) {
  const url = new URL(config.geminiApiKey);
  url.search = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm",
    timezone: "auto",
    forecast_days: "5"
  });
  return getJson(url);
}

function renderWeather(place, data) {
  const current = data.current;
  const [description, icon] = weatherInfo(current.weather_code);
  const locationParts = [place.name, place.admin1, place.country].filter(Boolean);

  document.querySelector("#cityName").textContent = [...new Set(locationParts)].join(", ");
  document.querySelector("#localDate").textContent = formatDate(current.time, {
    weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"
  });
  document.querySelector("#weatherIcon").textContent = icon;
  document.querySelector("#temperature").textContent = Math.round(current.temperature_2m);
  document.querySelector("#description").textContent = description;
  document.querySelector("#feelsLike").textContent = `Sensação de ${Math.round(current.apparent_temperature)}°C`;
  document.querySelector("#humidity").textContent = `${current.relative_humidity_2m}%`;
  document.querySelector("#wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.querySelector("#precipitation").textContent = `${current.precipitation} mm`;
  document.querySelector("#clouds").textContent = `${current.cloud_cover}%`;
  document.querySelector("#updatedAt").textContent = `Atualizado às ${current.time.split("T")[1]}`;

  const forecastList = document.querySelector("#forecastList");
  forecastList.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const [dayDescription, dayIcon] = weatherInfo(data.daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-day";
    card.innerHTML = `
      <p class="day-name">${index === 0 ? "Hoje" : formatDate(date, { weekday: "short" })}</p>
      <div class="day-icon" role="img" aria-label="${dayDescription}">${dayIcon}</div>
      <p class="day-temps">${Math.round(data.daily.temperature_2m_max[index])}°<span class="day-low">${Math.round(data.daily.temperature_2m_min[index])}°</span></p>
    `;
    forecastList.append(card);
  });

  weatherPanel.classList.remove("hidden");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  searchButton.disabled = true;
  searchButton.textContent = "Buscando...";
  weatherPanel.classList.add("hidden");
  setStatus("Consultando as condições meteorológicas...");

  try {
    const place = await searchCity(city);
    const weather = await getWeather(place);
    renderWeather(place, weather);
    setStatus("Previsão atualizada com sucesso.");
  } catch (error) {
    setStatus(error.message || "Ocorreu um erro inesperado. Tente novamente.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Buscar <span aria-hidden="true">↗</span>';
  }
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  document.querySelector("#themeIcon").textContent = isDark ? "☼" : "☾";
  document.querySelector("#themeText").textContent = isDark ? "Tema claro" : "Tema escuro";
  themeToggle.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema escuro");
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#10131f" : "#f1f3f8";
}

const savedTheme = localStorage.getItem("clima-vivo-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("clima-vivo-theme", nextTheme);
});

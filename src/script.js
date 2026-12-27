
const form = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchButton");
const statusMessage = document.querySelector("#status");
const weatherPanel = document.querySelector("#weatherPanel");
const themeToggle = document.querySelector("#themeToggle");

// Descrições e ícones da OpenWeatherMap
function weatherInfo(weather) {
  const descriptions = {
    Clear: ["Céu limpo", "☀️"],
    Clouds: ["Nublado", "☁️"],
    Rain: ["Chuva", "🌧️"],
    Drizzle: ["Garoa", "🌦️"],
    Thunderstorm: ["Trovoada", "⛈️"],
    Snow: ["Neve", "❄️"],
    Mist: ["Névoa", "🌫️"],
    Smoke: ["Fumaça", "🌫️"],
    Haze: ["Neblina", "🌫️"],
    Dust: ["Poeira", "🌫️"],
    Fog: ["Nevoeiro", "🌫️"],
    Sand: ["Areia", "🌫️"],
    Ash: ["Cinzas", "🌫️"],
    Squall: ["Rajadas de vento", "💨"],
    Tornado: ["Tornado", "🌪️"]
  };

  return descriptions[weather.main] || [
    weather.description || "Condição indisponível",
    "🌡️"
  ];
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function formatDate(date, options) {
  return new Intl.DateTimeFormat("pt-BR", options).format(date);
}

async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || "Erro ao consultar o servidor."
    );
  }

  return data;
}

// Pesquisa a cidade no backend
async function searchCity(city) {
  const params = new URLSearchParams({ city });

  const results = await getJson(
    `/api/geocode?${params}`
  );

  if (!results.length) {
    throw new Error("Cidade não encontrada.");
  }

  return results[0];
}

// Consulta o clima atual
async function getWeather(place) {
  const params = new URLSearchParams({
    lat: place.lat,
    lon: place.lon
  });

  return getJson(`/api/weather?${params}`);
}

// Consulta a previsão
async function getForecast(place) {
  const params = new URLSearchParams({
    lat: place.lat,
    lon: place.lon
  });

  return getJson(`/api/forecast?${params}`);
}

function renderWeather(place, data, forecast) {
  const current = data;
  const [description, icon] = weatherInfo(current.weather[0]);

  const locationParts = [
    place.name,
    place.state,
    place.country
  ].filter(Boolean);

  document.querySelector("#cityName").textContent =
    [...new Set(locationParts)].join(", ");

  document.querySelector("#localDate").textContent =
    formatDate(new Date(current.dt * 1000), {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit"
    });

  document.querySelector("#weatherIcon").textContent = icon;

  document.querySelector("#temperature").textContent =
    Math.round(current.main.temp);

  document.querySelector("#description").textContent =
    description;

  document.querySelector("#feelsLike").textContent =
    `Sensação de ${Math.round(current.main.feels_like)}°C`;

  document.querySelector("#humidity").textContent =
    `${current.main.humidity}%`;

  document.querySelector("#wind").textContent =
    `${Math.round(current.wind.speed * 3.6)} km/h`;

  document.querySelector("#precipitation").textContent =
    `${current.rain?.["1h"] ?? 0} mm`;

  document.querySelector("#clouds").textContent =
    `${current.clouds.all}%`;

  document.querySelector("#updatedAt").textContent =
    `Atualizado às ${formatDate(
      new Date(current.dt * 1000),
      { hour: "2-digit", minute: "2-digit" }
    )}`;

  // Agrupa a previsão por dia
  const dailyForecast = {};

  forecast.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyForecast[date]) {
      dailyForecast[date] = [];
    }

    dailyForecast[date].push(item);
  });

  const forecastList = document.querySelector("#forecastList");
  forecastList.replaceChildren();

  Object.entries(dailyForecast)
    .slice(0, 5)
    .forEach(([date, items], index) => {
      const temperatures = items.map(item => item.main.temp);

      const min = Math.min(...temperatures);
      const max = Math.max(...temperatures);

      const representative = items.find(item =>
        item.dt_txt.includes("12:00:00")
      ) || items[Math.floor(items.length / 2)];

      const [dayDescription, dayIcon] =
        weatherInfo(representative.weather[0]);

      const card = document.createElement("article");
      card.className = "forecast-day";

      const dateObject = new Date(`${date}T12:00:00`);

      const dayName = index === 0
        ? "Hoje"
        : formatDate(dateObject, { weekday: "short" });

      card.innerHTML = `
        <p class="day-name">${dayName}</p>
        <div class="day-icon" role="img"
          aria-label="${dayDescription}">${dayIcon}</div>
        <p class="day-temps">
          ${Math.round(max)}°
          <span class="day-low">${Math.round(min)}°</span>
        </p>
      `;

      forecastList.append(card);
    });

  weatherPanel.classList.remove("hidden");
}

// Pesquisa e atualização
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
    const forecast = await getForecast(place);

    renderWeather(place, weather, forecast);

    setStatus("Previsão atualizada com sucesso.");
  } catch (error) {
    setStatus(
      error.message || "Ocorreu um erro inesperado.",
      true
    );
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML =
      'Buscar <span aria-hidden="true">↗</span>';
  }
});

// Tema claro e escuro
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const isDark = theme === "dark";

  document.querySelector("#themeIcon").textContent =
    isDark ? "☼" : "☾";

  document.querySelector("#themeText").textContent =
    isDark ? "Tema claro" : "Tema escuro";

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Ativar tema claro" : "Ativar tema escuro"
  );

  document.querySelector('meta[name="theme-color"]').content =
    isDark ? "#10131f" : "#f1f3f8";
}

const savedTheme =
  localStorage.getItem("clima-vivo-theme") || "dark";

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark"
      ? "light"
      : "dark";

  applyTheme(nextTheme);
  localStorage.setItem("clima-vivo-theme", nextTheme);
});

import {
  fetchAirQuality,
  fetchCities,
  fetchForecast,
  fetchWeather
} from "./api.js";
import {
  addToHistory,
  getFavorites,
  getHistory,
  getSavedTheme,
  isFavorite,
  saveTheme,
  toggleFavorite
} from "./storage.js";
import {
  applyTheme,
  renderCityOptions,
  renderSavedPlaces,
  renderWeather,
  setBusy,
  setStatus,
  updateFavoriteButton
} from "./ui.js";

const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const cityPicker = document.getElementById("cityPicker");
const citySelect = document.getElementById("citySelect");
const locationButton = document.getElementById("locationButton");
const favoriteButton = document.getElementById("favoriteButton");
const historyList = document.getElementById("historyList");
const favoritesList = document.getElementById("favoritesList");
const themeToggle = document.getElementById("themeToggle");

let activeController = null;
let pendingCities = [];
let currentPlace = null;

function startRequest() {
  activeController?.abort();
  activeController = new AbortController();
  return activeController;
}

function refreshSavedPlaces() {
  renderSavedPlaces(historyList, getHistory(), "As cidades pesquisadas aparecerão aqui.");
  renderSavedPlaces(favoritesList, getFavorites(), "Você ainda não favoritou nenhuma cidade.");
}

function handleError(error) {
  if (error?.name === "AbortError") return;
  setStatus(error?.message || "Ocorreu um erro inesperado.", true);
}

async function loadPlace(place, signal) {
  setBusy(true);
  setStatus("Consultando as condições meteorológicas...");
  cityPicker.hidden = true;

  try {
    const [weather, forecast, airQuality] = await Promise.all([
      fetchWeather(place, { signal }),
      fetchForecast(place, { signal }),
      fetchAirQuality(place, { signal }).catch(() => null)
    ]);

    if (signal.aborted) return;

    const isCurrentLocation = place.name === "Minha localização";
    const completePlace = {
      ...place,
      name: isCurrentLocation ? (weather.name || place.name) : (place.name || weather.name || "Localização"),
      country: place.country || weather.sys?.country || ""
    };

    currentPlace = completePlace;
    renderWeather(completePlace, weather, forecast, airQuality);
    addToHistory(completePlace);
    refreshSavedPlaces();
    updateFavoriteButton(isFavorite(completePlace));
    setStatus("Previsão atualizada com sucesso.");
  } catch (error) {
    handleError(error);
  } finally {
    if (!signal.aborted) setBusy(false);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) return;

  const controller = startRequest();
  pendingCities = [];
  setBusy(true);
  cityPicker.hidden = true;
  setStatus("Pesquisando cidade...");

  try {
    const cities = await fetchCities(city, { signal: controller.signal });

    if (controller.signal.aborted) return;

    if (cities.length === 0) {
      throw new Error("Nenhuma cidade foi encontrada. Confira a grafia e tente novamente.");
    }

    pendingCities = cities;
    renderCityOptions(cities);

    if (cities.length > 1) {
      setStatus("Encontramos " + cities.length + " resultados. Selecione a cidade correta.");
      return;
    }

    await loadPlace(cities[0], controller.signal);
  } catch (error) {
    handleError(error);
  } finally {
    if (!controller.signal.aborted) setBusy(false);
  }
});

document.getElementById("confirmCityButton").addEventListener("click", async () => {
  const index = Number(citySelect.value);
  const place = pendingCities[index];

  if (!place) {
    setStatus("Selecione uma cidade válida.", true);
    return;
  }

  const controller = activeController && !activeController.signal.aborted
    ? activeController
    : startRequest();

  await loadPlace(place, controller.signal);
});

function loadSavedPlace(event, places) {
  const button = event.target.closest("button[data-place-id]");
  if (!button) return;

  const place = places.find((item) => item.id === button.dataset.placeId);
  if (!place) return;

  const controller = startRequest();
  loadPlace(place, controller.signal);
}

historyList.addEventListener("click", (event) => loadSavedPlace(event, getHistory()));
favoritesList.addEventListener("click", (event) => loadSavedPlace(event, getFavorites()));

favoriteButton.addEventListener("click", () => {
  if (!currentPlace) return;

  const result = toggleFavorite(currentPlace);
  updateFavoriteButton(result.isFavorite);
  refreshSavedPlaces();
  setStatus(result.isFavorite ? "Cidade adicionada aos favoritos." : "Cidade removida dos favoritos.");
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Seu navegador não oferece suporte à localização.", true);
    return;
  }

  const controller = startRequest();
  setBusy(true);
  setStatus("Obtendo sua localização...");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      if (controller.signal.aborted) return;

      const place = {
        name: "Minha localização",
        lat: position.coords.latitude,
        lon: position.coords.longitude
      };

      await loadPlace(place, controller.signal);
    },
    (error) => {
      if (controller.signal.aborted) return;

      const messages = {
        1: "Permita o acesso à localização para utilizar esta funcionalidade.",
        2: "Não foi possível determinar sua localização.",
        3: "A solicitação de localização expirou. Tente novamente."
      };

      setBusy(false);
      setStatus(messages[error.code] || "Não foi possível obter sua localização.", true);
    },
    {
      enableHighAccuracy: false,
      timeout: 10_000,
      maximumAge: 60_000
    }
  );
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

applyTheme(getSavedTheme());
refreshSavedPlaces();

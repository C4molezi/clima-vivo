const REQUEST_TIMEOUT_MS = 12_000;

async function requestJson(endpoint, { signal } = {}) {
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  let response;

  try {
    response = await fetch(endpoint, { signal: requestSignal });
  } catch {
    if (signal?.aborted) {
      throw new DOMException("Pesquisa cancelada.", "AbortError");
    }

    if (timeoutSignal.aborted) {
      throw new Error("A consulta demorou demais. Tente novamente.");
    }

    throw new Error("Não foi possível conectar ao servidor. Verifique sua conexão.");
  }

  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message = data?.error?.message
      || data?.error
      || data?.message
      || "O servidor retornou um erro inesperado.";

    throw new Error(typeof message === "string" ? message : "Falha na consulta.");
  }

  if (data === null) {
    throw new Error("O servidor retornou uma resposta inválida.");
  }

  return data;
}

function coordinatesQuery(place) {
  return new URLSearchParams({
    lat: String(place.lat),
    lon: String(place.lon)
  });
}

export async function fetchCities(city, options) {
  const params = new URLSearchParams({ city });
  const results = await requestJson("/api/geocode?" + params.toString(), options);

  if (!Array.isArray(results)) {
    throw new Error("A pesquisa de cidades retornou dados inválidos.");
  }

  return results.filter((place) => (
    typeof place.name === "string"
    && Number.isFinite(place.lat)
    && Number.isFinite(place.lon)
    && place.lat >= -90
    && place.lat <= 90
    && place.lon >= -180
    && place.lon <= 180
  ));
}

export async function fetchWeather(place, options) {
  const data = await requestJson("/api/weather?" + coordinatesQuery(place).toString(), options);

  if (
    !Number.isFinite(data?.dt)
    || !data.main
    || !Array.isArray(data.weather)
    || !data.sys
  ) {
    throw new Error("A resposta do clima atual está incompleta.");
  }

  return data;
}

export async function fetchForecast(place, options) {
  const data = await requestJson("/api/forecast?" + coordinatesQuery(place).toString(), options);

  if (!Array.isArray(data?.list)) {
    throw new Error("A resposta da previsão está incompleta.");
  }

  return data;
}

export function fetchAirQuality(place, options) {
  return requestJson("/api/air-quality?" + coordinatesQuery(place).toString(), options);
}

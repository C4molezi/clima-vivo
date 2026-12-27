const API_BASE_URL = "https://api.openweathermap.org";
const REQUEST_TIMEOUT_MS = 10_000;

export class OpenWeatherError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.name = "OpenWeatherError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getUpstreamError(responseStatus) {
  if (responseStatus === 401 || responseStatus === 403) {
    return new OpenWeatherError(
      502,
      "UPSTREAM_AUTH_ERROR",
      "A OpenWeatherMap recusou a chave de API ou não autorizou este serviço. Confira a chave e os serviços habilitados na sua conta."
    );
  }

  if (responseStatus === 429) {
    return new OpenWeatherError(
      503,
      "UPSTREAM_RATE_LIMIT",
      "O limite de requisições da OpenWeatherMap foi atingido. Tente novamente mais tarde."
    );
  }

  if (responseStatus >= 500) {
    return new OpenWeatherError(
      503,
      "UPSTREAM_UNAVAILABLE",
      "O serviço meteorológico está temporariamente indisponível."
    );
  }

  return new OpenWeatherError(
    502,
    "UPSTREAM_REQUEST_REJECTED",
    "A OpenWeatherMap rejeitou os parâmetros enviados."
  );
}

export async function requestOpenWeather(endpoint, parameters = {}) {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();

  if (!apiKey) {
    throw new OpenWeatherError(
      503,
      "API_KEY_NOT_CONFIGURED",
      "A chave da OpenWeatherMap não está configurada no servidor."
    );
  }

  const url = new URL(endpoint, API_BASE_URL);
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined && value !== null) {
      query.set(key, String(value));
    }
  }

  query.set("appid", apiKey);
  url.search = query.toString();

  let response;

  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw new OpenWeatherError(
        504,
        "UPSTREAM_TIMEOUT",
        "A consulta meteorológica demorou demais. Tente novamente."
      );
    }

    throw new OpenWeatherError(
      503,
      "UPSTREAM_CONNECTION_ERROR",
      "Não foi possível estabelecer conexão com o serviço meteorológico."
    );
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
    throw getUpstreamError(response.status);
  }

  if (!data || typeof data !== "object") {
    throw new OpenWeatherError(
      502,
      "UPSTREAM_INVALID_RESPONSE",
      "O serviço meteorológico retornou uma resposta inválida."
    );
  }

  return data;
}

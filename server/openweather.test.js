import test from "node:test";
import assert from "node:assert/strict";
import { OpenWeatherError, requestOpenWeather } from "./openweather.js";

test("trata uma resposta Forbidden em texto sem tentar convertê-la em JSON", async (context) => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.OPENWEATHER_API_KEY;

  process.env.OPENWEATHER_API_KEY = "test-key";
  globalThis.fetch = async () => new Response("Forbidden.", {
    status: 403,
    headers: { "Content-Type": "text/plain" }
  });

  context.after(() => {
    globalThis.fetch = originalFetch;

    if (originalApiKey === undefined) {
      delete process.env.OPENWEATHER_API_KEY;
    } else {
      process.env.OPENWEATHER_API_KEY = originalApiKey;
    }
  });

  await assert.rejects(
    requestOpenWeather("/data/2.5/weather", { lat: -23.5, lon: -46.6 }),
    (error) => (
      error instanceof OpenWeatherError
      && error.statusCode === 502
      && error.code === "UPSTREAM_AUTH_ERROR"
    )
  );
});

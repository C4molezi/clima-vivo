import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDailyForecast,
  buildHourlyForecast,
  formatLocalTimestamp,
  getAirQualityPresentation,
  getWeatherPresentation,
  getWindDirection
} from "./weather.js";

function forecastItem(timestamp, temperature, description = "céu limpo") {
  return {
    dt: timestamp,
    main: { temp: temperature },
    weather: [{ main: "Clear", description }]
  };
}

test("agrupa a previsão pelo dia local da cidade, não pelo dia UTC", () => {
  const items = [
    forecastItem(Date.UTC(2026, 0, 1, 23) / 1000, 18),
    forecastItem(Date.UTC(2026, 0, 2, 2) / 1000, 20)
  ];

  const days = buildDailyForecast(items, 3 * 60 * 60);

  assert.equal(days.length, 1);
  assert.equal(days[0].dateKey, "2026-01-02");
  assert.equal(days[0].min, 18);
  assert.equal(days[0].max, 20);
});

test("limita a previsão diária a cinco dias", () => {
  const items = Array.from({ length: 40 }, (_, index) =>
    forecastItem(Date.UTC(2026, 0, 1 + index, 12) / 1000, 20)
  );

  assert.equal(buildDailyForecast(items, 0, 5).length, 5);
});

test("seleciona os próximos horários disponíveis em ordem cronológica", () => {
  const now = Date.UTC(2026, 0, 1, 7) / 1000;
  const items = [
    forecastItem(now - 10_800, 15),
    forecastItem(now + 10_800, 17),
    forecastItem(now + 21_600, 18)
  ];

  const hours = buildHourlyForecast(items, 0, now, 2);

  assert.equal(hours.length, 2);
  assert.equal(hours[0].temperature, 17);
  assert.equal(hours[1].temperature, 18);
});

test("formata o horário considerando o deslocamento UTC do destino", () => {
  const timestamp = Date.UTC(2026, 0, 1, 23) / 1000;
  const result = formatLocalTimestamp(timestamp, 3 * 60 * 60, {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  assert.match(result, /02/);
});

test("retorna descrições, qualidade do ar e direção do vento", () => {
  assert.deepEqual(getWeatherPresentation({ main: "Rain", description: "chuva leve" }), {
    description: "Chuva leve",
    icon: "🌧️"
  });
  assert.equal(getAirQualityPresentation(1).label, "Boa");
  assert.equal(getAirQualityPresentation(5).label, "Muito ruim");
  assert.equal(getWindDirection(90), "Leste");
});

import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCity, parseCoordinates } from "./validation.js";

test("normaliza espaços e preserva o nome da cidade", () => {
  assert.equal(normalizeCity("  São   Paulo  "), "São Paulo");
});

test("rejeita cidade vazia, não textual ou excessivamente longa", () => {
  assert.equal(normalizeCity("   "), null);
  assert.equal(normalizeCity(["São Paulo"]), null);
  assert.equal(normalizeCity("x".repeat(101)), null);
});

test("aceita coordenadas dentro dos limites geográficos", () => {
  assert.deepEqual(parseCoordinates({ lat: "-23.55", lon: "-46.63" }), {
    lat: -23.55,
    lon: -46.63
  });
});

test("rejeita coordenadas vazias, fora do intervalo ou não numéricas", () => {
  assert.equal(parseCoordinates({ lat: "", lon: "0" }), null);
  assert.equal(parseCoordinates({ lat: "91", lon: "0" }), null);
  assert.equal(parseCoordinates({ lat: "0", lon: "-181" }), null);
  assert.equal(parseCoordinates({ lat: "abc", lon: "0" }), null);
  assert.equal(parseCoordinates({ lat: ["0"], lon: "0" }), null);
});

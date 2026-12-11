import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_CURRENCY,
  formatAdminActivityDescription,
  formatCOP,
  normalizeAdminSettings,
} from "../src/utils/adminCurrency.js";
import { initialSettings } from "../src/data/initialData.js";
import {
  readPersistentValue,
  writePersistentValue,
} from "../src/utils/persistence.js";

const key = "printsmart.settings.v1";
const plainSpaces = (value) => value.replace(/[\u00a0\u202f]/g, " ");

test("los importes administrativos identifican COP y usan separadores colombianos", () => {
  assert.equal(plainSpaces(formatCOP(1234567.89)), "COP 1.234.567,89");
  assert.equal(plainSpaces(formatCOP(28500000, 0)), "COP 28.500.000");
  assert.equal(plainSpaces(formatCOP(0)), "COP 0,00");
  assert.equal(plainSpaces(formatCOP(0.42)), "COP 0,42");
  assert.equal(plainSpaces(formatCOP(-1250.5)), "-COP 1.250,50");
});

test("los ajustes anteriores se fijan en COP conservando región y preferencias", () => {
  const previous = {
    ...initialSettings,
    currency: "USD",
    symbol: "US$",
    language: "en-US",
    timezone: "UTC",
    maintenance: true,
    customPreference: { retain: true },
  };
  const next = normalizeAdminSettings(previous);
  assert.deepEqual(next, { ...previous, currency: "COP", symbol: "$" });
  assert.equal(previous.currency, "USD");
  assert.equal(normalizeAdminSettings(next), next);
  assert.equal(normalizeAdminSettings(initialSettings), initialSettings);
});

test("una moneda o un símbolo incompatibles dentro de los ajustes quedan normalizados", () => {
  for (const previous of [
    { currency: "EUR", symbol: "€" },
    { currency: null, symbol: 123 },
    { language: "es-MX" },
  ]) {
    const next = normalizeAdminSettings(previous);
    assert.equal(next.currency, ADMIN_CURRENCY);
    assert.equal(next.symbol, "$");
    if (previous.language) assert.equal(next.language, previous.language);
  }
  for (const value of [null, [], "invalid", 3])
    assert.equal(normalizeAdminSettings(value), value);
});

test("la normalización persiste sin modificar importes ni ajustes ajenos", () => {
  const entries = new Map([
    [key, JSON.stringify({ ...initialSettings, currency: "EUR", symbol: "€" })],
    ["printsmart.orders.v1", '[{"amount":1234.56}]'],
  ]);
  const storage = {
    getItem: (name) => entries.get(name) ?? null,
    setItem: (name, value) => entries.set(name, value),
  };
  const read = readPersistentValue(key, initialSettings, storage);
  assert.equal(read.canPersist, true);
  const next = normalizeAdminSettings(read.value);
  assert.equal(writePersistentValue(key, next, initialSettings, storage).ok, true);
  assert.equal(JSON.parse(entries.get(key)).currency, "COP");
  assert.equal(entries.get("printsmart.orders.v1"), '[{"amount":1234.56}]');
});

test("normalizar COP conserva los originales corruptos y bloquea su sobrescritura", () => {
  for (const raw of ["{invalid", "[]", "null"]) {
    let original = raw;
    const storage = {
      getItem: () => original,
      setItem: (_name, value) => { original = value; },
    };
    const read = readPersistentValue(key, initialSettings, storage);
    assert.equal(read.canPersist, false);
    const next = normalizeAdminSettings(read.value);
    assert.equal(next.currency, "COP");
    assert.equal(writePersistentValue(key, next, initialSettings, storage).ok, false);
    assert.equal(original, raw);
  }
});

test("el historial previo se presenta en COP conservando la cifra y el texto no monetario", () => {
  for (const description of [
    "Modelo • $4,200.00",
    "Modelo • € 4.200,00",
    "Modelo • US$ 4,200.00",
    "Modelo • COP 4.200,00",
  ])
    assert.equal(
      plainSpaces(formatAdminActivityDescription(description)),
      "Modelo • COP 4.200,00",
    );
  for (const description of [
    "Reposición • 50 kg",
    "Modelo • tarifa por confirmar",
    "Modelo • $1.2.3",
  ])
    assert.equal(formatAdminActivityDescription(description), description);
});

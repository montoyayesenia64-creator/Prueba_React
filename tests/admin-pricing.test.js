/**
 * @file Precios COP de materiales, conversión de tarifas USD y migración local de materiales.
 * Los importes ya expresados en COP y los campos de inventario deben conservarse.
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  MATERIAL_PRICE_LIST,
  USD_TO_COP_RATE,
  USD_TO_COP_RATE_DATE,
  convertUSDToCOP,
  formatPriceReference,
  materialListPricePerKg,
  normalizeAdminMaterials,
  roundCOP,
} from "../src/utils/adminPricing.js";
import { initialMaterials } from "../src/data/initialData.js";

const LIST_PRICES = [139000, 110450, 363000, 1483000, 83500, 96250];

test("cada material tiene su precio COP por kg según la lista del negocio", () => {
  assert.deepEqual(
    Object.keys(MATERIAL_PRICE_LIST).map(materialListPricePerKg),
    [139000, 110450, 330000, 1483000, 83500, 96250, 79400],
  );
  assert.equal(materialListPricePerKg("Material desconocido"), null);
  assert.equal(
    formatPriceReference({ min: 90000, max: 188000 }).replace(/\s/g, " "),
    "COP 90.000 – COP 188.000 por kg",
  );
  assert.equal(
    formatPriceReference({ min: 330000, max: null }).replace(/\s/g, " "),
    "Desde COP 330.000 por kg",
  );
  assert.match(formatPriceReference({ industrial: true }), /Cotización industrial/);
  assert.equal(formatPriceReference(undefined), "");
});

test("las semillas usan precios COP de lista, sin conversión USD, e incluyen ABS Premium", () => {
  assert.equal(initialMaterials.length, 7);
  assert.deepEqual(initialMaterials.map((material) => material.price), [...LIST_PRICES, 79400]);
  for (const material of initialMaterials) {
    assert.equal(material.currency, "COP");
    assert.equal(material.priceConversion, undefined);
    assert.ok(material.priceReference);
  }
  assert.equal(initialMaterials[3].priceReference.industrial, true);
  assert.equal(initialMaterials[6].name, "ABS Premium");
  assert.deepEqual(normalizeAdminMaterials(initialMaterials), initialMaterials);
});

test("la conversión identifica la tasa y fecha adoptadas para el administrador", () => {
  assert.equal(USD_TO_COP_RATE, 3530.93);
  assert.equal(USD_TO_COP_RATE_DATE, "2026-12-11");
  assert.equal(convertUSDToCOP(1), 3530.93);
  assert.equal(convertUSDToCOP(45), 158891.85);
  assert.equal(convertUSDToCOP(32.5), 114755.23);
  assert.equal(convertUSDToCOP(420), 1482990.6);
  assert.equal(convertUSDToCOP(0), 0);
});

test("el redondeo monetario resuelve mitades afectadas por la representación binaria", () => {
  assert.equal(roundCOP(65322.204999999994), 65322.21);
  assert.equal(roundCOP(142481.855), 142481.86);
  assert.equal(roundCOP(11016.5016), 11016.5);
  assert.equal(roundCOP(308956.375), 308956.38);
});

test("un material marcado en USD se convierte una vez sin alterar existencias ni datos propios", () => {
  const original = Object.freeze({
    id: "CUSTOM-USD",
    name: "Filamento importado",
    currency: "USD",
    price: 32.5,
    stock: 7.25,
    reorder: 2,
    unit: "kg",
    supplier: "Proveedor propio",
    customField: "conservar",
  });
  const source = Object.freeze([original]);
  const normalized = normalizeAdminMaterials(source);

  assert.equal(normalized[0].price, 114755.23);
  assert.equal(normalized[0].currency, "COP");
  for (const field of ["id", "name", "stock", "reorder", "unit", "supplier", "customField"])
    assert.equal(normalized[0][field], original[field]);
  assert.equal(original.price, 32.5);
  assert.equal(original.currency, "USD");
  assert.deepEqual(normalizeAdminMaterials(normalized), normalized);
});

test("los seis precios originales reconocidos pasan a la lista COP sin reemplazar el inventario guardado", () => {
  const legacy = [
    { id: "MAT-001", name: "PLA Carbon Fiber", type: "PLA", unit: "kg", price: 45 },
    { id: "MAT-002", name: "PETG Neon Orange", type: "PETG", unit: "kg", price: 32.5 },
    { id: "MAT-003", name: "Tough Resin V4", type: "Resina", unit: "L", price: 175 },
    { id: "MAT-004", name: "Onyx Fibra de Carbono", type: "Onyx", unit: "kg", price: 420 },
    { id: "MAT-005", name: "ABS Industrial White", type: "ABS", unit: "kg", price: 28 },
    { id: "MAT-006", name: "PLA Silver Metallic", type: "PLA", unit: "kg", price: 38 },
  ].map((material, index) => ({
    ...material,
    stock: 20.5 - index,
    reorder: 1 + index,
    supplier: "Proveedor actualizado",
    notes: "Dato adicional del inventario guardado",
  }));
  const snapshot = structuredClone(legacy);
  const normalized = normalizeAdminMaterials(legacy);

  assert.deepEqual(normalized.slice(0, 6).map((material) => material.price), LIST_PRICES);
  assert.equal(normalized.length, legacy.length + 1);
  assert.equal(normalized[6].name, "ABS Premium");
  assert.equal(normalized[6].id, "MAT-007");
  assert.equal(normalized[6].price, 79400);
  normalized.slice(0, 6).forEach((material, index) => {
    assert.equal(material.currency, "COP");
    assert.equal(material.priceConversion, undefined);
    for (const [field, value] of Object.entries(snapshot[index]))
      if (field !== "price") assert.equal(material[field], value);
  });
  assert.deepEqual(legacy, snapshot);
  assert.deepEqual(normalizeAdminMaterials(normalized), normalized);
});

test("las semillas ya convertidas por TRM sin editar también pasan a la lista COP", () => {
  const converted = [
    { id: "MAT-001", name: "PLA Carbon Fiber", unit: "kg", price: 158891.85, currency: "COP",
      priceConversion: { from: "USD", originalPrice: 45 }, stock: 9 },
    { id: "MAT-003", name: "Tough Resin V4", unit: "L", price: 617912.75, currency: "COP",
      priceConversion: { from: "USD", originalPrice: 175 }, stock: 4 },
    { id: "MAT-007", name: "Material propio", unit: "kg", price: 50000, currency: "COP", stock: 1 },
  ];
  const normalized = normalizeAdminMaterials(converted);

  assert.deepEqual(normalized.map((material) => material.price), [139000, 363000, 50000, 79400]);
  assert.equal(normalized[0].stock, 9);
  assert.equal(normalized[0].priceConversion, undefined);
  assert.equal(normalized[3].name, "ABS Premium");
  assert.equal(normalized[3].id, "MAT-008");
  assert.deepEqual(normalizeAdminMaterials(normalized), normalized);
});

test("los materiales en COP, los precios editados y los registros añadidos no se reconvierten", () => {
  const materials = [
    { id: "MAT-001", name: "PLA Carbon Fiber", type: "PLA", unit: "kg", price: 45, currency: "COP", stock: 3 },
    { id: "MAT-002", name: "PETG Neon Orange", type: "PETG", unit: "kg", price: 95000, stock: 4 },
    { id: "CUSTOM-COP", name: "Material propio", price: 180000, currency: "COP", stock: 5 },
    { id: "CUSTOM-UNMARKED", name: "Material añadido", price: 45, stock: 6, customField: true },
  ];
  const snapshot = structuredClone(materials);
  const normalized = normalizeAdminMaterials(materials);

  assert.deepEqual(normalized.map((material) => material.price), [45, 95000, 180000, 45]);
  normalized.forEach((material, index) => {
    assert.equal(material.id, snapshot[index].id);
    assert.equal(material.stock, snapshot[index].stock);
  });
  assert.equal(normalized[3].customField, true);
  assert.deepEqual(materials, snapshot);
  assert.deepEqual(normalizeAdminMaterials(normalized), normalized);
});

test("una colección vacía o un valor superior incompatible no se sustituyen por semillas", () => {
  assert.deepEqual(normalizeAdminMaterials([]), []);
  for (const original of [undefined, null, {}, "{dato-incompleto", 42, false])
    assert.equal(normalizeAdminMaterials(original), original);
});

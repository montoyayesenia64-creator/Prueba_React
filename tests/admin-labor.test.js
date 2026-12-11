/**
 * @file Mano de obra activa administrativa: preparación por lote, acabado por
 * pieza y supervisión parcial de la impresión. La tarifa se expresa en COP/h.
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_LABOR_RATE_COP,
  estimateLabor,
} from "../src/utils/adminLabor.js";

const base = Object.freeze({
  gramsPerUnit: 100,
  layer: 0.2,
  materialType: "PLA",
  printHoursPerUnit: 2,
});
const estimate = (overrides = {}) => estimateLabor({ ...base, ...overrides });
const closeTo = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} debe aproximar ${expected}`);

test("la referencia suma trabajo activo y no cobra todas las horas de impresión", () => {
  const labor = estimateLabor(base);
  assert.equal(DEFAULT_LABOR_RATE_COP, 12000);
  assert.equal(labor.rate, 12000);
  assert.equal(labor.setupMinutes, 8);
  assert.equal(labor.finishingMinutes, 8);
  closeTo(labor.supervisionMinutes, 2.4);
  closeTo(labor.totalMinutes, 18.4);
  closeTo(labor.hours, 18.4 / 60);
  assert.equal(labor.cost, 3680);
  assert.equal(labor.materialFactor, 1);
  assert.equal(labor.layerFactor, 1);
  assert.ok(labor.hours < base.printHoursPerUnit);
});

test("el lote comparte una sola preparación y reduce el costo de mano de obra por pieza", () => {
  const single = estimate();
  const batch = estimate({ quantity: 10 });
  assert.equal(batch.setupMinutes, 8);
  assert.equal(batch.finishingMinutes, 80);
  closeTo(batch.supervisionMinutes, 24);
  closeTo(batch.totalMinutes, 112);
  closeTo(batch.hours, 112 / 60);
  assert.equal(batch.cost, 22400);
  assert.ok(batch.cost > single.cost);
  assert.ok(batch.cost / 10 < single.cost);
  assert.equal(single.cost * 10 - batch.cost, 14400);
});

test("la tarifa puede ser cero y el helper no impone el límite de la interfaz", () => {
  const standard = estimate();
  const free = estimate({ laborRate: 0 });
  assert.equal(free.cost, 0);
  assert.equal(free.rate, 0);
  assert.equal(free.hours, standard.hours);
  assert.equal(estimate({ laborRate: 2000000 }).cost, 613333.33);
});

test("la tarifa se aplica a horas sin redondearlas antes de calcular el importe", () => {
  const labor = estimate({ laborRate: 12345 });
  closeTo(labor.hours, 18.4 / 60);
  assert.equal(labor.cost, 3785.8);
  assert.notEqual(labor.cost, Math.round(labor.hours * 100) / 100 * labor.rate);
});

test("peso y duración afectan sus términos propios y aumentan el costo", () => {
  const standard = estimate();
  const heavier = estimate({ gramsPerUnit: 400 });
  const longer = estimate({ printHoursPerUnit: 4 });
  assert.equal(heavier.finishingMinutes, 13);
  assert.equal(heavier.setupMinutes, standard.setupMinutes);
  assert.equal(heavier.supervisionMinutes, standard.supervisionMinutes);
  assert.equal(heavier.cost, 4680);
  assert.equal(longer.finishingMinutes, standard.finishingMinutes);
  closeTo(longer.supervisionMinutes, 4.8);
  assert.equal(longer.cost, 4160);
  assert.ok(heavier.cost > standard.cost);
  assert.ok(longer.cost > standard.cost);
});

test("los factores de material cambian el acabado y un tipo desconocido usa factor uno", () => {
  const cases = [
    ["PLA", 1, 3680],
    ["PETG", 1.1, 3840],
    ["ABS", 1.2, 4000],
    ["TPU", 1.3, 4160],
    ["Resina", 1.5, 4480],
    ["Onyx", 1.25, 4080],
    ["Nylon", 1.2, 4000],
    ["Material personalizado", 1, 3680],
  ];
  for (const [materialType, factor, cost] of cases) {
    const labor = estimate({ materialType });
    assert.equal(labor.materialFactor, factor);
    closeTo(labor.finishingMinutes, 8 * factor);
    assert.equal(labor.setupMinutes, 8);
    closeTo(labor.supervisionMinutes, 2.4);
    assert.equal(labor.cost, cost);
  }
});

test("la capa fina aumenta el acabado y el factor respeta sus dos mesetas", () => {
  const standard = estimate();
  const fine = estimate({ layer: 0.1 });
  const veryFine = estimate({ layer: 0.05 });
  closeTo(fine.layerFactor, Math.SQRT2);
  assert.equal(fine.cost, 4342.74);
  assert.ok(fine.cost > standard.cost);
  assert.equal(veryFine.layerFactor, 1.5);
  assert.equal(veryFine.cost, 4480);
  assert.equal(estimate({ layer: 0.01 }).cost, veryFine.cost);
  assert.equal(estimate({ layer: 0.4 }).cost, standard.cost);
});

test("los límites de cantidad son inclusivos y la duración cero no cobra supervisión", () => {
  assert.equal(estimate({ quantity: 1 }).cost, 3680);
  assert.equal(estimate({ quantity: 1000 }).cost, 2081600);
  const labor = estimate({ printHoursPerUnit: 0 });
  assert.equal(labor.supervisionMinutes, 0);
  assert.equal(labor.cost, 3200);
});

test("cantidad no entera o fuera de rango y parámetros físicos inválidos se rechazan", () => {
  const invalidValues = {
    quantity: [0, -1, 1.5, 1001, NaN, Infinity, -Infinity],
    gramsPerUnit: [0, -1, NaN, Infinity, -Infinity],
    layer: [0, -0.1, NaN, Infinity, -Infinity],
    printHoursPerUnit: [-1, undefined, NaN, Infinity, -Infinity],
    laborRate: [-1, NaN, Infinity, -Infinity],
  };
  for (const [field, values] of Object.entries(invalidValues))
    for (const value of values)
      assert.throws(
        () => estimate({ [field]: value }),
        `${field} no debe admitir ${String(value)}`,
      );
});

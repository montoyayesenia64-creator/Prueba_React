/**
 * @file Pruebas de reglas numéricas y formatos, ejecutadas con npm test.
 * Utiliza node:test y assert sin montar React ni abrir un navegador.
 * Los resultados esperados parten de la cotización de referencia y de un volumen
 * geométrico conocido; no dependen del estado guardado por la aplicación.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { calculateQuote, parseSTL } from "../src/utils/calculator.js";
import { csvCell } from "../src/utils/export.js";
// Tetraedro cerrado con vértices sobre cada eje a 10 mm: volumen = 1000/6 mm³.
// El orden de las caras conserva una orientación consistente para sumar volúmenes.
const faces = [
  [
    [0, 0, 0],
    [0, 10, 0],
    [10, 0, 0],
  ],
  [
    [0, 0, 0],
    [10, 0, 0],
    [0, 0, 10],
  ],
  [
    [0, 0, 0],
    [0, 0, 10],
    [0, 10, 0],
  ],
  [
    [10, 0, 0],
    [0, 10, 0],
    [0, 0, 10],
  ],
];
// Los rubros se redondean a dos decimales antes de sumar el subtotal y el recargo,
// de modo que las líneas visibles de la cotización coincidan con su total.
test("cotización administrativa de referencia: tarifas COP y mano de obra estimada", () => {
  const quote = calculateQuote({});
  const expectedCOP = {
    material: 184633.5,
    machine: 65322.21,
    electricity: 11016.5,
    labor: 8081.13,
    subtotal: 269053.34,
    markup: 67263.34,
    total: 336316.68,
  };
  for (const [component, expected] of Object.entries(expectedCOP)) {
    assert.equal(
      quote[component],
      expected,
      `${component} debe expresar el costo estimado y redondeado en COP`,
    );
  }
  assert.equal(
    (quote.material + quote.machine + quote.electricity + quote.labor).toFixed(2),
    quote.subtotal.toFixed(2),
  );
  assert.equal(
    (quote.subtotal + quote.markup).toFixed(2),
    quote.total.toFixed(2),
  );
  assert.equal(quote.grams, 124.5);
  assert.equal(quote.gramsPerUnit, 124.5);
  assert.equal(quote.quantity, 1);
  assert.equal(quote.printHours, 14 + 22 / 60);
  assert.equal(quote.printHoursPerUnit, 14 + 22 / 60);
  assert.equal(quote.laborRate, 12000);
  assert.equal(quote.laborDetails.cost, quote.labor);
  assert.equal(quote.laborDetails.hours, quote.laborHours);
  assert.ok(Math.abs(quote.laborHours - 0.6734272417947715) < 1e-10);
});

test("un precio por kilogramo ingresado en COP no se convierte otra vez", () => {
  const quote = calculateQuote({ grams: 250, price: 180000 });
  assert.equal(quote.material, 45000);
  assert.equal(quote.grams, 250);
  // El precio por defecto es la referencia COP de Onyx (1.483.000 COP/kg), sin TRM.
  assert.equal(
    calculateQuote({ price: 1483000 }).material,
    calculateQuote({}).material,
  );
});
// Comprueba relaciones físicas del modelo estimado, además de cifras fijas.
test("el peso escala costos y una capa más gruesa reduce el tiempo", () => {
  const reference = calculateQuote({});
  const heavier = calculateQuote({ grams: 249 });
  const thicker = calculateQuote({ layer: 0.2 });
  assert.ok(Math.abs(heavier.material - reference.material * 2) <= 0.0100001);
  assert.ok(Math.abs(heavier.machine - reference.machine * 2) <= 0.0100001);
  assert.ok(Math.abs(heavier.electricity - reference.electricity * 2) <= 0.0100001);
  assert.equal(heavier.printHours, reference.printHours * 2);
  assert.equal(thicker.printHours, reference.printHours / 2);
});

test("un lote escala peso y tiempo una sola vez y comparte la preparación de mano de obra", () => {
  const parameters = {
    grams: 100,
    price: 45000,
    layer: 0.2,
    materialType: "PLA",
    laborRate: 12000,
  };
  const single = calculateQuote(parameters);
  const batch = calculateQuote({ ...parameters, quantity: 10 });

  assert.equal(batch.quantity, 10);
  assert.equal(batch.gramsPerUnit, 100);
  assert.equal(batch.grams, 1000);
  assert.equal(batch.printHoursPerUnit, single.printHoursPerUnit);
  assert.equal(batch.printHours, single.printHours * 10);
  assert.equal(batch.material, 45000);
  assert.ok(Math.abs(batch.machine - single.machine * 10) <= 0.0500001);
  assert.ok(Math.abs(batch.electricity - single.electricity * 10) <= 0.0500001);
  assert.ok(batch.labor > single.labor);
  assert.ok(batch.labor < single.labor * 10);
  assert.equal(batch.laborDetails.setupMinutes, 8);
  assert.equal(
    (batch.material + batch.machine + batch.electricity + batch.labor).toFixed(2),
    batch.subtotal.toFixed(2),
  );
  assert.equal(
    (batch.subtotal + batch.markup).toFixed(2),
    batch.total.toFixed(2),
  );
});

test("la tarifa editable cambia solo la mano de obra y acepta una tarifa cero", () => {
  const reference = calculateQuote({ laborRate: 12000 });
  const freeLabor = calculateQuote({ laborRate: 0 });
  assert.equal(freeLabor.labor, 0);
  assert.equal(freeLabor.laborHours, reference.laborHours);
  for (const component of ["material", "machine", "electricity", "grams", "printHours"])
    assert.equal(freeLabor[component], reference[component]);
  assert.ok(freeLabor.total < reference.total);
});
// La misma geometría se expresa como texto y como binario para cubrir ambos lectores.
test("STL ASCII: volumen conocido y número de triángulos", () => {
  const source = `solid tetra\n${faces.map((face) => `facet normal 0 0 0\nouter loop\n${face.map((vertex) => `vertex ${vertex.join(" ")}`).join("\n")}\nendloop\nendfacet`).join("\n")}\nendsolid tetra`;
  const result = parseSTL(new TextEncoder().encode(source).buffer);
  assert.equal(result.triangles, 4);
  assert.ok(Math.abs(result.volumeCm3 - 1 / 6) < 1e-9);
});
test("STL binario: volumen equivalente al ASCII", () => {
  // 84 bytes de cabecera/contador más 50 por cara; los float32 se escriben little-endian.
  const buffer = new ArrayBuffer(84 + faces.length * 50);
  const view = new DataView(buffer);
  view.setUint32(80, faces.length, true);
  faces.forEach((face, i) =>
    face
      .flat()
      .forEach((coordinate, j) =>
        view.setFloat32(84 + i * 50 + 12 + j * 4, coordinate, true),
      ),
  );
  assert.ok(Math.abs(parseSTL(buffer).volumeCm3 - 1 / 6) < 1e-9);
});
// Las rutas de error deben rechazar datos incompletos, texto ajeno a STL y volumen cero.
test("STL inválido y malla sin volumen se rechazan", () => {
  assert.throws(() => parseSTL(new ArrayBuffer(5)), /vacío|incompleto/);
  assert.throws(
    () =>
      parseSTL(
        new TextEncoder().encode("Este documento no es un archivo STL válido")
          .buffer,
      ),
    /válido/,
  );
  assert.throws(
    () =>
      parseSTL(
        new TextEncoder().encode(
          "solid x\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendsolid x",
        ).buffer,
      ),
    /volumen/,
  );
});
// Protege las celdas al abrir el archivo y conserva comillas/separadores introducidos.
test("CSV conserva comillas y neutraliza fórmulas de hojas de cálculo", () => {
  assert.equal(csvCell('Empresa "ABC"; S.A.'), '"Empresa ""ABC""; S.A."');
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell(" @SUM(A1)"), '"\' @SUM(A1)"');
  assert.equal(csvCell(42), '"42"');
});

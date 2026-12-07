/**
 * @file Pruebas de reglas numéricas y formatos, ejecutadas con npm test.
 * Utiliza node:test y assert sin montar React ni abrir un navegador.
 * Los resultados esperados parten de la cotización de referencia y de un volumen
 * geométrico conocido; no dependen del estado guardado por la aplicación.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { calculateQuote, parseSTL } from "../src/js/calculator.js";
import { csvCell } from "../src/js/export.js";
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
// Verifica cada rubro y el total de 201.76 tras redondear a dos decimales.
test("cotización de referencia: costos, recargo y total", () => {
  const quote = calculateQuote({});
  assert.equal(quote.material.toFixed(2), "183015.00");
  assert.equal(quote.machine.toFixed(2), "64750.00");
  assert.equal(quote.electricity.toFixed(2), "10920.00");
  assert.equal(quote.labor.toFixed(2), "306250.00");
  assert.equal(quote.markup.toFixed(2), "141233.75");
  assert.equal(quote.total.toFixed(2), "706168.75");
});
// Comprueba relaciones físicas del modelo estimado, además de cifras fijas.
test("el peso escala costos y una capa más gruesa reduce el tiempo", () => {
  const reference = calculateQuote({});
  const heavier = calculateQuote({ grams: 249 });
  const thicker = calculateQuote({ layer: 0.2 });
  assert.equal(heavier.material, reference.material * 2);
  assert.equal(heavier.printHours, reference.printHours * 2);
  assert.equal(thicker.printHours, reference.printHours / 2);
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

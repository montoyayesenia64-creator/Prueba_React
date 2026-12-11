/**
 * @file Recorrido de integración con un Edge/Chrome ya abierto y perfil aislado.
 * Uso: node scripts/browser-smoke.mjs [URL de Vite] [URL de depuración]
 * CDP es el protocolo de depuración del navegador; se conecta mediante WebSocket.
 * El script restablece printsmart.* en el origen de prueba y crea registros QA.
 * Guarda capturas, descargas y result.json en .qa/, que queda fuera de Git.
 * No debe ejecutarse sobre un perfil que contenga datos personales de PrintSmart.
 */
import assert from "node:assert/strict";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
// Argumentos opcionales: servidor de la aplicación y servidor CDP del navegador.
const base = process.argv[2] || "http://127.0.0.1:5173";
const debug = process.argv[3] || "http://127.0.0.1:9222";
assert.ok(
  ["localhost", "127.0.0.1"].includes(new URL(base).hostname),
  "Usar únicamente el servidor local de QA",
);
const output = resolve(".qa");
await mkdir(resolve(output, "downloads"), { recursive: true });
// Elimina solo descargas conocidas de QA para no confundir archivos antiguos con nuevos.
const expectedDownloads = [
  "pedidos-printsmart.csv",
  "cotizacion-printsmart.pdf",
  "analisis-printsmart.xml",
  "analisis-printsmart.pdf",
];
for (const file of expectedDownloads)
  await unlink(resolve(output, "downloads", file)).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
// Selecciona una pestaña de prueba y excluye los procesos de extensiones del navegador.
const targets = await (await fetch(`${debug}/json/list`)).json();
const target = targets.find(
  (item) => item.type === "page" && !item.url.startsWith("chrome-extension:"),
);
assert.ok(target, "Falta una pestaña de prueba en el navegador");
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});
let id = 0;
// Cada comando tiene un ID; pending relaciona su respuesta con la promesa que lo espera.
const pending = new Map();
const errors = [];
// También recoge errores de JavaScript/consola para hacer fallar el recorrido al final.
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    message.error ? entry.reject(message.error) : entry.resolve(message.result);
  }
  if (message.method === "Runtime.exceptionThrown")
    errors.push(
      message.params.exceptionDetails.exception?.description ||
        message.params.exceptionDetails.text,
    );
  if (
    message.method === "Runtime.consoleAPICalled" &&
    message.params.type === "error"
  )
    errors.push(
      message.params.args.map((arg) => arg.value || arg.description).join(" "),
    );
};
/** Envía un comando CDP y espera la respuesta que tenga su mismo identificador. */
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const current = ++id;
    pending.set(current, { resolve: res, reject: rej });
    ws.send(JSON.stringify({ id: current, method, params }));
  });
const pause = (ms) => new Promise((res) => setTimeout(res, ms));
/** Ejecuta una expresión en la pestaña; las excepciones del navegador se propagan a Node. */
async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails)
    throw new Error(
      result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text,
    );
  return result.result.value;
}
/** Espera una condición de la UI, con un máximo de 50 intentos separados por 100 ms. */
async function until(expression, message) {
  for (let i = 0; i < 50; i++) {
    if (await evaluate(`Boolean(${expression})`)) return;
    await pause(100);
  }
  throw new Error(`Espera agotada: ${message}`);
}
/** Busca un botón por su texto exacto; selectorClick permite elegir controles sin texto. */
const click = async (text) => {
  await evaluate(
    `(() => { const el = [...document.querySelectorAll('button')].find(el => el.textContent.trim() === ${JSON.stringify(text)}); if (!el) throw new Error('Botón no encontrado: ' + ${JSON.stringify(text)}); el.click(); })()`,
  );
  await pause(120);
};
const selectorClick = async (selector) => {
  await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  await pause(100);
};
/** Usa el setter nativo y emite input/change para actualizar los campos controlados de React. */
const input = async (selector, value) => {
  await evaluate(
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('Campo no encontrado'); const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(String(value))}); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); })()`,
  );
  await pause(80);
};
/** Cambia de ruta y espera su título; screenshot y stored recogen evidencias de la pantalla. */
const route = async (path, title) => {
  await cdp("Page.navigate", { url: `${base}/admin/${path}` });
  await until(
    `document.querySelector('h1')?.textContent === ${JSON.stringify(title)}`,
    title,
  );
  await pause(150);
};
const screenshot = async (name) => {
  const result = await cdp("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  await writeFile(
    resolve(output, `${name}.png`),
    Buffer.from(result.data, "base64"),
  );
};
const stored = (key) =>
  evaluate(
    `JSON.parse(localStorage.getItem(${JSON.stringify(`printsmart.${key}.v1`)}))`,
  );
/** Comprueba el --user-data-dir exacto antes de modificar datos del navegador. */
async function verifyIsolatedProfile() {
  const expected = resolve(".qa", "browser-profile")
    .replaceAll("/", "\\")
    .toLowerCase();
  let commandLine;
  try {
    commandLine = (await cdp("Browser.getBrowserCommandLine")).arguments.join(
      " ",
    );
  } catch {
    await cdp("Page.navigate", { url: "edge://version/" });
    await until(
      `document.getElementById('command_line') || document.body.innerText.includes('--user-data-dir')`,
      "Evidencia del perfil QA",
    );
    commandLine = await evaluate(
      `document.getElementById('command_line')?.textContent || document.body.innerText`,
    );
  }
  const normalized = commandLine.replaceAll("/", "\\").toLowerCase();
  assert.ok(
    normalized.includes(`--user-data-dir="${expected}"`) ||
      normalized.includes(`--user-data-dir=${expected} `) ||
      normalized.endsWith(`--user-data-dir=${expected}`),
    "Perfil personal o desconocido: no se permite restablecer datos",
  );
}
/** Accede por el formulario existente; no crea sesiones mediante inyección. */
async function loginAdmin() {
  await cdp("Page.navigate", { url: `${base}/login` });
  await until(`document.querySelector('#correo')`, "Login");
  await input("#correo", "administrador@printsmart3d.com");
  await input("#contrasena", "12345"); // Usuario provisional ORIGINAL de Eilin.
  await click("Iniciar sesión");
  await until(
    `location.pathname === '/admin/dashboard' && document.querySelector('h1')?.textContent === 'Dashboard Ejecutivo'`,
    "Dashboard autenticado",
  );
}
// Recorrido: rutas → inventario → pedidos/stock → usuarios → cotización → ajustes → móvil.
try {
  await cdp("Runtime.enable");
  await cdp("Page.enable");
  await verifyIsolatedProfile();
  await cdp("Browser.setDownloadBehavior", {
    behavior: "allow",
    downloadPath: resolve(output, "downloads"),
  });
  await cdp("Emulation.setDeviceMetricsOverride", {
    width: 1348,
    height: 700,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp("Page.navigate", { url: `${base}/login` });
  await until(`document.querySelector('#correo')`, "Carga inicial");
  // Nunca borrar datos de un navegador personal: se exige un perfil de QA.
  await evaluate(
    `Object.keys(localStorage).filter(key => key.startsWith('printsmart.')).forEach(key => localStorage.removeItem(key)); sessionStorage.removeItem('printsmart.signedout');`,
  );
  await loginAdmin();
  await pause(600);
  const pages = [
    ["dashboard", "Dashboard Ejecutivo"],
    ["materiales", "Gestión Maestra de Materiales"],
    ["pedidos", "Gestión de Pedidos"],
    ["calculos", "Calculadora de Costos de Impresión (COP)"],
    ["reportes", "Análisis de Desempeño"],
    ["usuarios", "Gestión de Usuarios"],
    ["configuracion", "Configuración General"],
  ];
  for (const [path, title] of pages) {
    await route(path, title);
    await screenshot(path);
    assert.equal(
      await evaluate(
        "document.documentElement.scrollWidth <= window.innerWidth",
      ),
      true,
      `Overflow en ${path}`,
    );
  }
  console.log("PASS: siete rutas de escritorio, sin desbordamiento horizontal");

  await route("materiales", "Gestión Maestra de Materiales");
  await input('[name="name"]', "QA PLA Test");
  await input('[name="supplier"]', "Proveedor QA");
  await input('[name="stock"]', "10");
  await input('[name="price"]', "45");
  await click("Registrar Material");
  await until(
    `document.querySelector('.inventory-table').textContent.includes('QA PLA Test')`,
    "Registro de material",
  );
  assert.ok(
    (await stored("materials")).some((item) => item.name === "QA PLA Test"),
  );
  await input('input[type="search"]', "QA PLA Test");
  assert.equal(
    await evaluate(
      'document.querySelectorAll(".inventory-table tbody tr").length',
    ),
    1,
  );
  await input('input[type="search"]', "");
  await click("Filtros");
  await input("dialog select", "Crítico");
  await click("Ver resultados");
  assert.equal(
    await evaluate(
      'document.querySelectorAll(".inventory-table tbody tr").length',
    ),
    3,
  );
  await click("Filtros •");
  await click("Restablecer");
  await click("Ver resultados");
  await evaluate(
    `[...document.querySelectorAll('.material-link')].find(el => el.textContent.includes('PLA Carbon Fiber')).click()`,
  );
  await pause(100);
  await click("Editar material");
  await input('[name="name"]', "PLA Carbon Fiber QA");
  await click("Guardar Material");
  assert.equal((await stored("orders"))[0].material, "PLA Carbon Fiber QA");
  console.log("PASS: registro, búsqueda, filtros y persistencia de materiales");

  await click("Nuevo Trabajo de Impresión");
  await input('dialog [name="client"]', "Cliente QA");
  await input('dialog [name="model"]', "Modelo QA");
  await input('dialog [name="amount"]', "201.76");
  await click("Crear trabajo");
  await until(
    `document.querySelector('.orders-table')?.textContent.includes('Cliente QA')`,
    "Creación de pedido",
  );
  const created = (await stored("orders")).find(
    (item) => item.client === "Cliente QA",
  );
  await click(`#${created.id}`);
  await click("Aprobar revisión técnica");
  const before = (await stored("materials")).find(
    (item) => item.name === created.material,
  ).stock;
  await click("Aprobar e iniciar impresión");
  const after = (await stored("materials")).find(
    (item) => item.name === created.material,
  ).stock;
  assert.ok(Math.abs(before - after - created.weight / 1000) < 1e-8);
  await click("Completar trabajo");
  assert.equal(
    (await stored("orders")).find((item) => item.id === created.id).status,
    "Completado",
  );
  await click("Exportar CSV");
  // Resina: el consumo en gramos se convierte a litros antes del descuento.
  await click("#PP-9383");
  const resinBefore = (await stored("materials")).find(
    (item) => item.type === "Resina",
  ).stock;
  await click("Aprobar e iniciar impresión");
  const resinAfter = (await stored("materials")).find(
    (item) => item.type === "Resina",
  ).stock;
  assert.ok(Math.abs(resinBefore - resinAfter - 86 / 1100) < 1e-8);
  // Falta de stock: el pedido debe conservar el estado financiero.
  await route("materiales", "Gestión Maestra de Materiales");
  await evaluate(
    `[...document.querySelectorAll('.material-link')].find(el => el.textContent.includes('PLA Carbon Fiber QA')).click()`,
  );
  await pause(100);
  await click("Editar material");
  await input('[name="stock"]', "0");
  await click("Guardar Material");
  await route("pedidos", "Gestión de Pedidos");
  await click("#PP-9382");
  await click("Aprobar revisión técnica");
  await click("Aprobar e iniciar impresión");
  assert.equal(
    (await stored("orders")).find((item) => item.id === "PP-9382").status,
    "Pendiente finanzas",
  );
  assert.equal(
    (await stored("materials")).find(
      (item) => item.name === "PLA Carbon Fiber QA",
    ).stock,
    0,
  );
  console.log(
    "PASS: crear, aprobar, descontar stock, completar pedido y exportar CSV",
  );

  await route("usuarios", "Gestión de Usuarios");
  await click("Añadir Usuario");
  await input("dialog input:not([type])", "Usuario QA");
  await input('dialog input[type="email"]', "qa@example.com");
  await click("Guardar usuario");
  assert.ok(
    (await stored("users")).some((item) => item.email === "qa@example.com"),
  );
  await click("Clientes");
  assert.equal(
    await evaluate('document.querySelectorAll(".users-table tbody tr").length'),
    1,
  );
  await click("Todos");
  console.log("PASS: registro y pestañas de usuarios");

  await route("calculos", "Calculadora de Costos de Impresión");
  const firstQuote = await evaluate(
    'document.querySelector(".quote-total strong").textContent',
  );
  assert.ok(firstQuote.includes("336.315,21"));
  await click("0.20");
  assert.notEqual(
    await evaluate('document.querySelector(".quote-total strong").textContent'),
    firstQuote,
  );
  await click("0.10");
  await click("GENERAR COTIZACIÓN OFICIAL");
  const stl =
    "solid tetra\nfacet normal 0 0 0\nouter loop\nvertex 10 0 0\nvertex 0 10 0\nvertex 0 0 10\nendloop\nendfacet\nendsolid tetra";
  await writeFile(resolve(output, "tetra.stl"), stl);
  await writeFile(resolve(output, "invalid.txt"), "archivo incorrecto");
  const dom = await cdp("DOM.getDocument");
  const fileNode = await cdp("DOM.querySelector", {
    nodeId: dom.root.nodeId,
    selector: "input[type=file]",
  });
  await cdp("DOM.setFileInputFiles", {
    nodeId: fileNode.nodeId,
    files: [resolve(output, "invalid.txt")],
  });
  await until(
    `document.querySelector('[role=alert]')?.textContent.includes('.stl')`,
    "Validación de extensión",
  );
  await cdp("DOM.setFileInputFiles", {
    nodeId: fileNode.nodeId,
    files: [resolve(output, "tetra.stl")],
  });
  await until(
    `document.querySelector('.drop-zone').textContent.includes('tetra.stl')`,
    "Carga de STL",
  );
  console.log("PASS: recálculo de cotización, PDF y carga real de STL");

  await route("reportes", "Análisis de Desempeño");
  const revenue = await evaluate(
    'document.querySelector(".stat-value").textContent',
  );
  await input(".client-select", "BioLab Medical");
  assert.notEqual(
    await evaluate('document.querySelector(".stat-value").textContent'),
    revenue,
  );
  await click("Excel");
  await click("Reporte PDF");

  await route("configuracion", "Configuración General");
  assert.equal((await stored("settings")).currency, "COP");
  assert.equal((await stored("settings")).symbol, "$");
  assert.equal(
    await evaluate(
      '[...document.querySelectorAll(".currency-card input")].every(input => input.readOnly)',
    ),
    true,
  );
  await selectorClick(".maintenance-card input[type=checkbox]");
  await click("Ver como visitante");
  assert.equal(
    await evaluate('document.querySelector("h1").textContent'),
    "Estamos en mantenimiento",
  );
  await click("Volver a la vista de administrador");
  await selectorClick(".maintenance-card input[type=checkbox]");
  await click("Optimizar Almacenamiento");
  await pause(300);
  assert.equal((await stored("settings")).optimized, true);
  await cdp("Page.reload");
  await until(`document.querySelector('h1')`, "Recarga");
  assert.ok(
    (await stored("materials")).some((item) => item.name === "QA PLA Test"),
  );
  assert.equal(
    await evaluate('document.querySelector(".sidebar-link.logout").disabled'),
    false,
  );
  // Regresión: un navegador con el indicador antiguo nunca debe quedar en la entrada demo.
  await evaluate(`sessionStorage.setItem('printsmart.signedout', 'true')`);
  await cdp("Page.navigate", { url: `${base}/#/dashboard` });
  await until(
    `document.querySelector('h1')?.textContent === 'Dashboard Ejecutivo'`,
    "Acceso con indicador de sesión antiguo",
  );
  assert.equal(
    await evaluate(
      `document.body.textContent.includes('Entrar a la demostración')`,
    ),
    false,
  );
  await evaluate(`sessionStorage.removeItem('printsmart.signedout')`);
  await click("Cerrar Sesión");
  await click("Cerrar sesión");
  await until(
    `location.pathname === '/login' && document.querySelector('#correo')`,
    "Logout real hacia login",
  );
  assert.equal(
    await evaluate(`localStorage.getItem('usuarioPrintSmart')`),
    null,
  );
  assert.ok(
    (await stored("materials")).some((item) => item.name === "QA PLA Test"),
  );
  await loginAdmin();
  await evaluate(
    `document.querySelector('[aria-label="Cerrar aviso"]')?.click()`,
  );
  console.log(
    "PASS: filtros de reportes, Excel, mantenimiento, persistencia, alias antiguo y logout/login por formulario",
  );

  await cdp("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  for (const [path, title] of pages) {
    await route(path, title);
    assert.equal(
      await evaluate(
        "document.documentElement.scrollWidth <= window.innerWidth",
      ),
      true,
      `Overflow móvil: ${path}`,
    );
  }
  await route("dashboard", "Dashboard Ejecutivo");
  await screenshot("mobile");
  await selectorClick(".mobile-menu");
  assert.equal(
    await evaluate(
      'document.querySelector(".admin-layout").classList.contains("mobile-open")',
    ),
    true,
  );
  console.log("PASS: siete pantallas móviles y apertura del menú");
  await pause(700);
  // Confirma las descargas y la firma PDF antes de guardar un resultado satisfactorio.
  const downloads = await readdir(resolve(output, "downloads"));
  for (const file of expectedDownloads)
    assert.ok(downloads.includes(file), `Descarga pendiente: ${file}`);
  assert.equal(
    (await readFile(resolve(output, "downloads/cotizacion-printsmart.pdf")))
      .subarray(0, 4)
      .toString(),
    "%PDF",
  );
  assert.equal(errors.length, 0, errors.join("\n"));
  await writeFile(
    resolve(output, "result.json"),
    JSON.stringify(
      {
        status: "passed",
        checks: [
          "7 desktop routes",
          "7 mobile routes",
          "material create/search/filter",
          "order workflow/stock",
          "user create/tabs",
          "quote/STL",
          "CSV/PDF/Excel downloads",
          "report filters",
          "maintenance",
          "persistence",
          "session",
        ],
        downloads,
        consoleErrors: errors,
      },
      null,
      2,
    ),
  );
  console.log("PASS: cuatro archivos descargados y cero errores de consola");
} finally {
  ws.close();
}

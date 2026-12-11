/**
 * Recorrido real mediante CDP. Requiere Edge/Chrome con perfil EXCLUSIVO de QA:
 * --remote-debugging-port=9222 --user-data-dir=<repo>/.qa/browser-profile
 * node scripts/integration-smoke.mjs --stage=technical|master|client|operator|final
 * Opcionales: --base=http://127.0.0.1:5173 --debug=http://127.0.0.1:9222
 * Verifica el perfil antes de restablecer las claves de la aplicación de prueba.
 * Las sesiones se crean exclusivamente mediante el formulario de login existente.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const option = (name, fallback) =>
  process.argv
    .find((arg) => arg.startsWith(`--${name}=`))
    ?.slice(name.length + 3) || fallback;
const stage = option("stage", "technical");
assert.ok(
  ["technical", "master", "client", "operator", "final"].includes(stage),
  "Etapa desconocida",
);
const base = option("base", "http://127.0.0.1:5173").replace(/\/$/, "");
const debug = option("debug", "http://127.0.0.1:9222").replace(/\/$/, "");
assert.ok(
  ["127.0.0.1", "localhost"].includes(new URL(base).hostname),
  "Solo servidor local de QA",
);
const output = resolve(".qa", `integration-${stage}`);
await mkdir(output, { recursive: true });
const result = {
  stage,
  base,
  startedAt: new Date().toISOString(),
  status: "running",
  checks: [],
  routes: [],
  consoleErrors: [],
  networkFailures: [],
  dialogs: [],
  limitations: [
    "Las cuentas existentes son provisionales; no se valida autenticación de backend, cobros, correo, cámara ni producción física.",
  ],
};
const targets = await (await fetch(`${debug}/json/list`)).json();
const target = targets.find(
  (item) => item.type === "page" && !item.url.startsWith("chrome-extension:"),
);
assert.ok(target, "Falta una pestaña de QA");
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});
let sequence = 0;
let collecting = false;
const pending = new Map();
const requests = new Map();
const pause = (ms) => new Promise((res) => setTimeout(res, ms));
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++sequence;
    const timer = setTimeout(() => {
      pending.delete(id);
      rej(new Error(`Tiempo agotado CDP: ${method}`));
    }, 15000);
    pending.set(id, {
      resolve: (value) => {
        clearTimeout(timer);
        res(value);
      },
      reject: (error) => {
        clearTimeout(timer);
        rej(error);
      },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const entry = pending.get(message.id);
    if (entry) {
      pending.delete(message.id);
      message.error
        ? entry.reject(message.error)
        : entry.resolve(message.result);
    }
  }
  if (message.method === "Page.javascriptDialogOpening") {
    result.dialogs.push({
      type: message.params.type,
      message: message.params.message,
    });
    void cdp("Page.handleJavaScriptDialog", {
      accept:
        message.params.type === "confirm" || message.params.type === "alert",
    });
  }
  if (!collecting) return;
  if (message.method === "Runtime.exceptionThrown")
    result.consoleErrors.push(
      message.params.exceptionDetails.exception?.description ||
        message.params.exceptionDetails.text,
    );
  if (
    message.method === "Runtime.consoleAPICalled" &&
    message.params.type === "error"
  )
    result.consoleErrors.push(
      message.params.args.map((arg) => arg.value || arg.description).join(" "),
    );
  if (message.method === "Network.requestWillBeSent")
    requests.set(message.params.requestId, message.params.request.url);
  if (
    message.method === "Network.responseReceived" &&
    message.params.response.status >= 400
  )
    result.networkFailures.push({
      url: message.params.response.url,
      status: message.params.response.status,
    });
  if (
    message.method === "Network.loadingFailed" &&
    !message.params.canceled &&
    !message.params.errorText?.includes("ERR_ABORTED")
  )
    result.networkFailures.push({
      url: requests.get(message.params.requestId),
      error: message.params.errorText,
    });
};
async function evaluate(expression) {
  const value = await cdp("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (value.exceptionDetails)
    throw new Error(
      value.exceptionDetails.exception?.description ||
        value.exceptionDetails.text,
    );
  return value.result.value;
}
async function until(expression, message, attempts = 80) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      if (await evaluate(`Boolean(${expression})`)) return;
    } catch (error) {
      lastError = error;
    }
    await pause(100);
  }
  throw new Error(
    `Espera agotada: ${message}${lastError ? ` (${lastError.message})` : ""}`,
  );
}
async function screenshot(name) {
  const shot = await cdp("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });
  await writeFile(
    resolve(output, `${name.replace(/[^a-z0-9-]/gi, "-")}.png`),
    Buffer.from(shot.data, "base64"),
  );
}
async function physicalClick(elementExpression, description) {
  // Espera a que el control termine de moverse (p. ej. el carrito se desliza 0,3 s) antes de calcular el punto.
  await evaluate(`new Promise(resolve => {
    const el = ${elementExpression};
    if (!el) return resolve();
    let last = '', stable = 0;
    const tick = () => {
      const r = el.getBoundingClientRect(), key = [r.x, r.y, r.width, r.height].join();
      if (key === last) { if (++stable >= 3) return resolve(); } else { stable = 0; last = key; }
      setTimeout(tick, 60);
    };
    tick();
  })`);
  const point = await evaluate(`(() => {
    const el = ${elementExpression};
    if (!el) throw new Error('Control ausente: ' + ${JSON.stringify(description)});
    if (el.disabled) throw new Error('Control deshabilitado: ' + ${JSON.stringify(description)});
    if (!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) throw new Error('Control oculto: ' + ${JSON.stringify(description)});
    el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    const rect=el.getBoundingClientRect();
    const left=Math.max(0,rect.left), right=Math.min(innerWidth,rect.right), top=Math.max(0,rect.top), bottom=Math.min(innerHeight,rect.bottom);
    if(right<=left || bottom<=top) throw new Error('Control fuera del viewport: ' + ${JSON.stringify(description)});
    for(const [fx,fy] of [[.5,.5],[.9,.5],[.1,.5],[.5,.1],[.5,.9],[.9,.1],[.9,.9]]) {
      const x=left+(right-left)*fx,y=top+(bottom-top)*fy;
      const hit=document.elementFromPoint(x,y);
      if(hit===el || el.contains(hit)) return {x,y};
    }
    throw new Error('Control tapado: ' + ${JSON.stringify(description)});
  })()`);
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
  await cdp("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...point,
    button: "left",
    clickCount: 1,
  });
  await cdp("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...point,
    button: "left",
    clickCount: 1,
  });
  await pause(130);
}
async function click(selector) {
  await physicalClick(
    `document.querySelector(${JSON.stringify(selector)})`,
    selector,
  );
}
async function button(text, within = "document") {
  await physicalClick(
    `[...${within}.querySelectorAll('button')].find(el => el.textContent.trim() === ${JSON.stringify(text)} && el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))`,
    text,
  );
}
async function input(selector, value) {
  await evaluate(
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('Campo ausente: ' + ${JSON.stringify(selector)}); const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el, ${JSON.stringify(String(value))}); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input',{bubbles:true})); })()`,
  );
  await pause(80);
}
async function navigate(path, selector) {
  await cdp("Page.navigate", { url: base + path });
  await until(
    `document.querySelector(${JSON.stringify(selector)})`,
    `${path}: ${selector}`,
  );
  await pause(180);
}
const stored = (key) =>
  evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);
async function check(name, action) {
  result.currentCheck = name;
  const start = Date.now();
  await action();
  result.checks.push({
    name,
    status: "passed",
    durationMs: Date.now() - start,
  });
  console.log(`PASS: ${name}`);
}
async function pageHealth(label) {
  // También carga las imágenes lazy para detectar referencias rotas del catálogo.
  await evaluate(
    `document.querySelectorAll('img').forEach(img => img.loading = 'eager')`,
  );
  await until(
    `[...document.images].every(img => img.complete)`,
    `${label}: imagenes completas`,
  );
  const broken = await evaluate(
    `[...document.images].filter(img => !img.naturalWidth).map(img => img.src)`,
  );
  assert.deepEqual(broken, [], `${label}: imágenes rotas`);
  const dimensions = await evaluate(
    `({viewport:innerWidth,document:document.documentElement.scrollWidth})`,
  );
  result.routes.push({
    label,
    url: await evaluate("location.href"),
    ...dimensions,
    brokenImages: broken,
  });
  assert.ok(
    dimensions.document <= dimensions.viewport + 1,
    `${label}: desbordamiento horizontal ${JSON.stringify(dimensions)}`,
  );
  assert.equal(
    await evaluate(`Boolean(document.querySelector('vite-error-overlay'))`),
    false,
    `${label}: error Vite`,
  );
  assert.ok(
    await evaluate(`document.body.innerText.trim().length > 20`),
    `${label}: pantalla vacía`,
  );
  if (!label.startsWith("404"))
    assert.equal(
      await evaluate(`Boolean(document.querySelector('.not-found'))`),
      false,
      `${label}: se montó 404`,
    );
  if (
    await evaluate(
      `innerWidth < 600 && Boolean(document.querySelector('.layout-tecnico__main'))`,
    )
  ) {
    await evaluate(
      `document.querySelector('.layout-tecnico__content').scrollIntoView({block:'start'})`,
    );
    await pause(120);
    const titleOccluded = await evaluate(
      `(() => { const heading=document.querySelector('.layout-tecnico__content h1, .layout-tecnico__content h2'); if(!heading) return false; const rect=heading.getBoundingClientRect(); const x=Math.max(1,Math.min(innerWidth-1,rect.left+Math.min(rect.width/2,100))); const y=Math.max(1,Math.min(innerHeight-1,rect.top+rect.height/2)); return Boolean(document.elementFromPoint(x,y)?.closest('.sidebar-tecnico')); })()`,
    );
    assert.equal(
      titleOccluded,
      false,
      `${label}: sidebar tapa el título del contenido móvil`,
    );
  }
}
const desktop = () =>
  cdp("Emulation.setDeviceMetricsOverride", {
    width: 1366,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
const mobile = () =>
  cdp("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
const credentials = {
  admin: "administrador@printsmart3d.com",
  tecnico: "tecnico@printsmart3d.com",
  cliente: "cliente@printsmart3d.com",
  operario: "operario@printsmart3d.com",
};
async function login(role) {
  await navigate("/login", "#correo");
  await input("#correo", credentials[role]);
  await input("#contrasena", "12345"); // Credencial original de la rama Eilin.
  await click(".login-btn-ingresar");
  await until(`location.pathname.startsWith('/${role}')`, `login ${role}`);
  await until(
    `!document.querySelector('.login-btn-ingresar')`,
    `montaje ${role}`,
  );
}
async function logout(role) {
  if (role === "admin") {
    await button("Cerrar Sesión");
    await button("Cerrar sesión", "document.querySelector('dialog')");
  } else if (role === "tecnico") await click(".sidebar-tecnico__logout");
  else if (role === "cliente") {
    if (
      await evaluate(
        `document.querySelector('.cliente-portal')?.classList.contains('sidebar-oculto')`,
      )
    )
      await click(".btn-toggle-sidebar");
    await click(".cl-sidebar-footer button");
  } else await button("Cerrar sesión");
  await until(
    `location.pathname === '/login' && document.querySelector('#correo')`,
    `logout ${role}`,
  );
  assert.equal(
    await stored("usuarioPrintSmart"),
    null,
    "sesión conservada después del logout",
  );
}
async function clientMobileSection(id) {
  if (
    await evaluate(
      `document.querySelector('.cliente-portal')?.classList.contains('sidebar-oculto')`,
    )
  )
    await click(".btn-toggle-sidebar");
  await until(
    `(() => { const menu=document.querySelector('.cl-sidebar'); const rect=menu.getBoundingClientRect(); return getComputedStyle(menu).display !== 'none' && rect.right > 0 && rect.left < innerWidth; })()`,
    "menú cliente visible en móvil",
  );
  await click(`#nav-${id}`);
  await until(
    `document.querySelector('#sec-${id}') && document.querySelector('.cliente-portal')?.classList.contains('sidebar-oculto')`,
    `sección ${id} y cierre del menú móvil`,
  );
  // La barra se desliza con una transición CSS: se espera a que termine antes de medir.
  await until(
    `document.querySelector('.cl-sidebar').getBoundingClientRect().right <= 1`,
    "El menú sigue encima del contenido después de navegar",
  );
}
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
      "evidencia del perfil aislado",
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
    "No se pudo comprobar el perfil QA; se prohíbe modificar almacenamiento",
  );
  result.profile = {
    verified: true,
    expected,
    verification:
      "Browser.getBrowserCommandLine o edge://version, --user-data-dir exacto",
  };
}
const adminPages = [
  ["dashboard", "Dashboard Ejecutivo"],
  ["materiales", "Gestión Maestra de Materiales"],
  ["pedidos", "Gestión de Pedidos"],
  ["calculos", "Calculadora de Costos de Impresión (COP)"],
  ["reportes", "Análisis de Desempeño"],
  ["usuarios", "Gestión de Usuarios"],
  ["configuracion", "Configuración General"],
];
const technicalPages = [
  ["", ".dashboard-tecnico"],
  ["/impresoras", ".impresoras"],
  ["/diagnosticos", ".diagnosticos"],
  ["/mantenimientos", ".mantenimientos"],
];

try {
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await verifyIsolatedProfile();
  await desktop();
  await navigate("/", ".public-scope");
  // Solo después de verificar el perfil EXCLUSIVO y únicamente claves conocidas.
  await evaluate(
    `Object.keys(localStorage).filter(key => key.startsWith('printsmart.') || key.startsWith('printsmart_') || key.startsWith('ps3d_') || ['carritoPrintSmart','usuarioPrintSmart','impresoras','diagnosticos','mantenimientos','pedidos','materiales','impresiones','nombreUsuario','nombreOperario','configuracionOperario'].includes(key)).forEach(key => localStorage.removeItem(key)); ['rolActual','clienteNombre','clienteEmail','printsmart.signedout'].forEach(key => sessionStorage.removeItem(key));`,
  );
  await cdp("Network.enable");
  collecting = true;

  await check("Página pública, catálogo y navegación hash", async () => {
    await navigate("/", ".tarjeta-producto");
    await pageHealth("public-desktop");
    await screenshot("public-desktop");
    const before = await evaluate(
      `document.querySelector('.carrusel-producto img').src`,
    );
    await click('.carrusel-producto [aria-label="Imagen siguiente"]');
    assert.notEqual(
      await evaluate(`document.querySelector('.carrusel-producto img').src`),
      before,
    );
    await navigate("/login", "#correo");
    await button("Catálogo");
    await until(
      `location.hash === '#catalogo' && document.querySelector('#catalogo')`,
      "hash comercial",
    );
    await until(
      `Math.abs(document.querySelector('#catalogo').getBoundingClientRect().top) < 180`,
      "desplazamiento al catálogo",
    );
    await pageHealth("public-hash");
  });
  await check(
    "Carrito: agregar, cantidades, mínimo, persistir y eliminar",
    async () => {
      await click(".tarjeta-producto .btn-carrito");
      await until(
        `document.querySelector('.producto-carrito')`,
        "producto del carrito",
      );
      assert.equal((await stored("carritoPrintSmart"))[0].cantidad, 1);
      await click('[aria-label="Aumentar cantidad"]');
      assert.equal((await stored("carritoPrintSmart"))[0].cantidad, 2);
      await click('[aria-label="Disminuir cantidad"]');
      await click('[aria-label="Disminuir cantidad"]');
      assert.equal((await stored("carritoPrintSmart"))[0].cantidad, 1);
      await navigate("/", ".tarjeta-producto");
      await click('[aria-label="Carrito de compras"]');
      assert.equal(
        await evaluate(`document.querySelectorAll('.producto-carrito').length`),
        1,
      );
      await click('[aria-label="Eliminar producto"]');
      assert.deepEqual(await stored("carritoPrintSmart"), []);
      await click('[aria-label="Cerrar carrito"]');
      await click(".tarjeta-producto .btn-carrito");
      await screenshot("cart"); // Conservamos un producto para comprobar logout.
    },
  );
  await check(
    "Guard sin sesión, credenciales erróneas y registro provisional",
    async () => {
      await navigate("/admin", "#correo");
      assert.equal(await evaluate("location.pathname"), "/login");
      await input("#correo", "cliente@printsmart3d.com");
      await input("#contrasena", "incorrecta");
      await click(".login-btn-ingresar");
      await until(
        `document.querySelector('.login-error')?.textContent.includes('incorrectos')`,
        "rechazo login",
      );
      await navigate("/registro", "#registro-nombre");
      for (const [selector, value] of [
        ["#registro-nombre", "Cliente QA"],
        ["#registro-correo", "qa@example.com"],
        ["#registro-telefono", "12345"],
        ["#registro-contrasena", "prueba123"],
        ["#registro-confirmar", "prueba123"],
      ])
        await input(selector, value);
      await click(".registro-btn-crear");
      await until(
        `document.querySelector('.registro-error')?.textContent.includes('10')`,
        "validación teléfono",
      );
      await input("#registro-telefono", "3001234567");
      await input("#registro-confirmar", "distinta");
      await click(".registro-btn-crear");
      await until(
        `document.querySelector('.registro-error')?.textContent.includes('coinciden')`,
        "confirmación contraseña",
      );
      await input("#registro-confirmar", "prueba123");
      await click(".registro-btn-crear");
      await until(
        `document.querySelector('.registro-exito')?.textContent.includes('No se creó una cuenta')`,
        "registro honesto",
      );
      assert.equal(await stored("usuarioPrintSmart"), null);
    },
  );
  await check(
    "Administrador: siete rutas, modal, inventario y calculadora",
    async () => {
      await login("admin");
      for (const [path, title] of adminPages) {
        await navigate(`/admin/${path}`, ".admin-layout");
        await until(
          `document.querySelector('h1')?.textContent === ${JSON.stringify(title)}`,
          title,
        );
        assert.equal(
          await evaluate(`document.querySelector('.public-scope')`),
          null,
        );
        await pageHealth(`admin-${path}-desktop`);
        await screenshot(`admin-${path}`);
      }
      await navigate("/admin/materiales", ".inventory-table");
      await input('[name="name"]', `QA PLA ${stage}`);
      await input('[name="supplier"]', "Proveedor QA");
      await input('[name="stock"]', "10");
      await input('[name="price"]', "45");
      await button("Registrar Material");
      assert.ok(
        (await stored("printsmart.materials.v1")).some(
          (item) => item.name === `QA PLA ${stage}`,
        ),
      );
      await button("Nuevo Trabajo de Impresión");
      await until(
        `document.querySelector('dialog[open]')`,
        "modal nuevo trabajo",
      );
      await input('dialog [name="client"]', "Cliente QA");
      await input('dialog [name="model"]', `Modelo QA ${stage}`);
      await input('dialog [name="amount"]', "201.76");
      await button("Crear trabajo");
      await until(
        `document.querySelector('.orders-table')?.textContent.includes('Cliente QA')`,
        "pedido creado",
      );
      assert.ok(
        (await stored("printsmart.orders.v1")).some(
          (item) => item.client === "Cliente QA",
        ),
      );
      await navigate("/admin/calculos", ".quote-total strong");
      const quote = await evaluate(
        `document.querySelector('.quote-total strong').textContent`,
      );
      await button("0.20");
      assert.notEqual(
        await evaluate(
          `document.querySelector('.quote-total strong').textContent`,
        ),
        quote,
      );
      await navigate("/administrador/reportes", ".admin-layout");
      assert.equal(await evaluate("location.pathname"), "/admin/reportes");
      await navigate("/#/dashboard", ".admin-layout");
      assert.equal(await evaluate("location.pathname"), "/admin/dashboard");
      await mobile();
      for (const [path, title] of adminPages) {
        await navigate(`/admin/${path}`, ".admin-layout");
        await until(
          `document.querySelector('h1')?.textContent === ${JSON.stringify(title)}`,
          title,
        );
        await pageHealth(`admin-${path}-mobile`);
      }
      await screenshot("admin-mobile");
      await click('[aria-label="Abrir menú"]');
      assert.equal(
        await evaluate(
          `document.querySelector('.admin-layout').classList.contains('mobile-open')`,
        ),
        true,
      );
      await click('[aria-label="Cerrar menú"]');
      await desktop();
      await logout("admin");
      assert.equal((await stored("carritoPrintSmart")).length, 1);
      assert.ok(
        (await stored("printsmart.materials.v1")).some(
          (item) => item.name === `QA PLA ${stage}`,
        ),
      );
    },
  );
  await check(
    "Técnico: cuatro rutas, impresora, diagnóstico y mantenimiento",
    async () => {
      await login("tecnico");
      // Selector real de cada contenedor evita depender del título del Navbar.
      for (const [path, selector] of technicalPages) {
        await navigate("/tecnico" + path, selector);
        await pageHealth(`technical${path || "/dashboard"}-desktop`);
        await screenshot(`technical${path || "/dashboard"}`);
      }
      await navigate("/admin", ".tecnico-scope");
      assert.equal(await evaluate("location.pathname"), "/tecnico");
      await navigate("/tecnico/impresoras", ".tecnico-scope");
      await button("Registrar equipo");
      for (const [field, value] of [
        ["codigo", `QA-${stage}`],
        ["nombre", `Impresora QA ${stage}`],
        ["modelo", "Modelo QA"],
        ["ubicacion", "Laboratorio QA"],
      ])
        await input(`.impresoras-modal [name="${field}"]`, value);
      await click('.impresoras-modal button[type="submit"]');
      await until(
        `!document.querySelector('.impresoras-modal')`,
        "impresora guardada",
      );
      const printer = (await stored("impresoras")).find(
        (item) => item.codigo === `QA-${stage}`.toUpperCase(),
      );
      assert.ok(printer);
      await navigate("/tecnico/diagnosticos", ".tecnico-scope");
      await button("Nuevo diagnóstico");
      await input('[name="codigo"]', `DIA-QA-${stage}`);
      await input('[name="impresoraId"]', printer.id);
      await input('[name="falla"]', "Revisión QA de calibración");
      await input('[name="diagnostico"]', "Verificación visual y dimensional");
      await click('.diagnosticos-modal button[type="submit"]');
      await until(
        `!document.querySelector('.diagnosticos-modal')`,
        "diagnóstico guardado",
      );
      assert.ok(
        (await stored("diagnosticos")).some(
          (item) => item.codigo === `DIA-QA-${stage}`,
        ),
      );
      await click('[title="Iniciar revisión"]');
      await click('[title="Finalizar diagnóstico"]');
      await input('[name="resultado"]', "Equipo calibrado");
      await input('[name="observaciones"]', "Prueba QA completada");
      await click('.diagnosticos-modal button[type="submit"]');
      await until(
        `!document.querySelector('.diagnosticos-modal')`,
        "diagnóstico finalizado",
      );
      assert.equal((await stored("diagnosticos"))[0].estado, "Finalizado");
      await navigate("/tecnico/mantenimientos", ".tecnico-scope");
      await button("Programar intervención");
      await input('[name="impresoraId"]', printer.id);
      const today = await evaluate(
        `document.querySelector('[name="fechaProgramada"]').min`,
      );
      await input('[name="fechaProgramada"]', today);
      await input('[name="descripcion"]', `Limpieza preventiva QA ${stage}`);
      await click('.mantenimientos-modal button[type="submit"]');
      await until(
        `!document.querySelector('.mantenimientos-modal')`,
        "programación guardada",
      );
      assert.equal((await stored("mantenimientos"))[0].estado, "Programado");
      await button("Iniciar trabajo");
      assert.equal((await stored("impresoras"))[0].estado, "En mantenimiento");
      await button("Registrar cierre");
      await input(
        '[name="actividadesRealizadas"]',
        "Limpieza y prueba de funcionamiento QA",
      );
      await input('[name="resultadoPrueba"]', "Aprobada");
      await click('.mantenimientos-modal button[type="submit"]');
      await until(
        `!document.querySelector('.mantenimientos-modal')`,
        "cierre guardado",
      );
      assert.equal((await stored("mantenimientos"))[0].estado, "Finalizado");
      assert.equal((await stored("impresoras"))[0].estado, "Disponible");
      await navigate("/tecnico/impresoras", ".tecnico-scope");
      assert.ok(
        await evaluate(
          `document.body.innerText.includes(${JSON.stringify(`Impresora QA ${stage}`)})`,
        ),
      );
      await mobile();
      for (const [path, selector] of technicalPages) {
        await navigate("/tecnico" + path, selector);
        await pageHealth(`technical${path || "/dashboard"}-mobile`);
      }
      await screenshot("technical-mobile");
      await desktop();
      await logout("tecnico");
      assert.ok(
        (await stored("impresoras")).some((item) => item.id === printer.id),
      );
    },
  );
  if (stage !== "technical") {
    await check(
      stage === "master"
        ? "Cliente anterior: acceso y seis secciones"
        : "Cliente: seis secciones, perfil, archivo, pedido, pago y cancelación persistentes",
      async () => {
        await login("cliente");
        await until(`document.querySelector('.cl-sidebar')`, "portal cliente");
        for (const id of [
          "dashboard",
          "catalogo",
          "realizar",
          "pedidos",
          "estado",
          "config",
        ]) {
          await click(`#nav-${id}`);
          await pageHealth(`client-${id}-desktop`);
          await screenshot(`client-${id}`);
        }
        if (stage !== "master") {
          const clientKey = "ps3d_cliente_v1:cliente@printsmart3d.com";
          await input(
            '#sec-config input[placeholder="Tu nombre completo"]',
            `Cliente QA ${stage}`,
          );
          await input('#sec-config input[type="tel"]', "3001234567");
          await button("Guardar Cambios");
          assert.equal(
            (await stored(clientKey + ":perfil")).nombre,
            `Cliente QA ${stage}`,
          );
          await navigate("/cliente", ".cl-sidebar");
          await click("#nav-config");
          assert.equal(
            await evaluate(
              `document.querySelector('#sec-config input[placeholder="Tu nombre completo"]').value`,
            ),
            `Cliente QA ${stage}`,
          );
          await click("#nav-catalogo");
          await click(".cl-cat-btn");
          await until(
            `document.querySelector('#paso1')`,
            "producto precargado",
          );
          assert.ok(
            await evaluate(
              `document.querySelector('#paso1 input[type="text"]').value.length > 0`,
            ),
          );
          await input(
            '#paso1 input[type="text"]',
            `Pedido cliente QA ${stage}`,
          );
          const firstPrice = await evaluate(
            `document.querySelector('.cl-inversion-valor').textContent`,
          );
          await input('#paso1 input[type="number"]', "2");
          assert.notEqual(
            await evaluate(
              `document.querySelector('.cl-inversion-valor').textContent`,
            ),
            firstPrice,
          );
          const reference = resolve(output, "reference.stl");
          await writeFile(
            reference,
            "solid qa\nfacet normal 0 0 0\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid qa",
          );
          const documentNode = await cdp("DOM.getDocument");
          const fileNode = await cdp("DOM.querySelector", {
            nodeId: documentNode.root.nodeId,
            selector: "#paso1 input[type=file]",
          });
          await cdp("DOM.setFileInputFiles", {
            nodeId: fileNode.nodeId,
            files: [reference],
          });
          await until(
            `document.querySelector('#uploadPreview')?.textContent.includes('reference.stl')`,
            "archivo de referencia real",
          );
          await click("#paso1 .btn-confirmar");
          await until(`document.querySelector('#paso2')`, "paso envío");
          await input("#envio-direccion", "Calle QA 123");
          await input("#envio-ciudad", "Medellín");
          await click(".cl-metodo-btn:nth-of-type(2)");
          await button("Finalizar pedido");
          await until(`document.querySelector('#paso3')`, "pedido confirmado");
          const clientOrder = (await stored(clientKey + ":pedidos"))[0];
          assert.equal(clientOrder.nombre, `Pedido cliente QA ${stage}`);
          assert.equal(clientOrder.cantidad, 2);
          assert.equal(clientOrder.archivo, "reference.stl");
          assert.equal(clientOrder.pago.metodo, "Efectivo contra entrega");
          assert.equal(clientOrder.envio.direccion, "Calle QA 123");
          await click("#nav-pedidos");
          await button("Ver detalles");
          await until(
            `document.querySelector('#sec-estado')?.textContent.includes(${JSON.stringify(clientOrder.id)})`,
            "detalle pedido guardado",
          );
          await physicalClick(
            `[...document.querySelectorAll('#sec-estado button')].find(b=>b.textContent.includes('Simular avance:'))`,
            "Simular avance local",
          );
          assert.notEqual(
            (await stored(clientKey + ":pedidos"))[0].estado,
            "recibido",
          );
          await button("Cancelar pedido");
          await button("Confirmar cancelación");
          assert.equal(
            (await stored(clientKey + ":pedidos"))[0].estado,
            "cancelado",
          );
          await navigate("/cliente", ".cl-sidebar");
          await click("#nav-pedidos");
          assert.ok(
            await evaluate(
              `document.querySelector('#sec-pedidos')?.textContent.includes(${JSON.stringify(clientOrder.nombre)}) || document.querySelector('.cl-main')?.textContent.includes(${JSON.stringify(clientOrder.nombre)})`,
            ),
          );
        }
        await mobile();
        for (const id of ["dashboard", "catalogo", "pedidos", "config"]) {
          await clientMobileSection(id);
          await pageHealth(`client-${id}-mobile`);
        }
        await screenshot("client-mobile");
        await desktop();
        await navigate("/admin", ".cl-sidebar");
        assert.ok((await evaluate("location.pathname")).startsWith("/cliente"));
        if (stage !== "master") {
          await navigate("/#/cliente", ".cl-sidebar");
          assert.equal(await evaluate("location.pathname"), "/cliente");
          await navigate("/cliente/inexistente", ".not-found");
          assert.ok(
            await evaluate(
              `document.querySelector('h1').textContent.includes('no encontrada')`,
            ),
          );
          await navigate("/cliente", ".cl-sidebar");
        }
        await logout("cliente");
        assert.equal((await stored("carritoPrintSmart")).length, 1);
        if (stage !== "master")
          assert.equal(
            (
              await stored("ps3d_cliente_v1:cliente@printsmart3d.com:pedidos")
            )[0].estado,
            "cancelado",
          );
      },
    );
  }
  if (stage === "master") {
    await check(
      "Operario anterior: dashboard, acceso por rol y logout",
      async () => {
        await login("operario");
        await until(
          `document.querySelector('.operario-layout')`,
          "dashboard operario anterior",
        );
        await pageHealth("operator-legacy-desktop");
        await screenshot("operator-legacy-desktop");
        await mobile();
        await pageHealth("operator-legacy-mobile");
        await screenshot("operator-legacy-mobile");
        await desktop();
        await logout("operario");
        assert.equal((await stored("carritoPrintSmart")).length, 1);
      },
    );
    result.limitations.push(
      "Etapa master: Cliente y Operario corresponden a versiones anteriores; los flujos nuevos se validan después de integrar Jade y Yesenia.",
    );
  }
  if (["operator", "final"].includes(stage)) {
    await check(
      "Operario: seis módulos, reposición, impresión completa, cálculos y perfil",
      async () => {
        await login("operario");
        await until(
          `document.querySelector('.operario-layout')`,
          "portal operario",
        );
        await pageHealth("operator-desktop");
        await screenshot("operator-desktop");
        for (const path of [
          "",
          "impresiones",
          "pedidos",
          "materiales",
          "configuracion",
          "calculos",
        ]) {
          await navigate("/operario/" + path, ".operario-layout");
          await pageHealth(`operator-${path || "inicio"}-desktop`);
        }
        await navigate("/operario/configuracion", "#nombre-operario");
        await input("#nombre-operario", `Operario QA ${stage}`);
        await input("#telefono-operario", "3001234567");
        await click('.configuracion-contenedor button[type="submit"]');
        assert.equal(
          await evaluate(`localStorage.getItem('printsmart_nombre_operario')`),
          `Operario QA ${stage}`,
        );
        await navigate("/operario", ".operario-layout");
        assert.ok(
          await evaluate(
            `document.querySelector('.operario-profile').textContent.includes(${JSON.stringify(`Operario QA ${stage}`)})`,
          ),
        );
        await navigate("/operario/materiales", ".materiales-contenedor");
        await input('[placeholder="Buscar material..."]', "PETG");
        assert.equal(
          await evaluate(
            `document.querySelector('.materiales-card .tabla-trabajos').tBodies[0].rows.length`,
          ),
          1,
        );
        await input('[placeholder="Buscar material..."]', "");
        await button("Solicitar reposición");
        await input("#cantidad-reposicion", "1000");
        await button("Enviar solicitud");
        await until(
          `!document.querySelector('.materiales-modal')`,
          "solicitud de reposición",
        );
        assert.ok(
          await evaluate(
            `document.querySelector('.materiales-contenedor').textContent.includes('Pendiente')`,
          ),
        );
        await navigate("/operario/pedidos", ".pedidos-contenedor");
        await click(".pedidos-btn-detalle");
        await until(
          `document.querySelector('.pedidos-modal')`,
          "detalle pedido operario",
        );
        await click(".pedidos-btn-impresion");
        await until(
          `document.querySelector('.impresiones-contenedor')`,
          "navegación pedido a impresión",
        );
        const openPrintJob = async () => {
          await physicalClick(
            `[...document.querySelectorAll('.impresiones-contenedor tbody tr')].find(row=>row.textContent.includes('P002'))?.querySelector('button')`,
            "Acción del trabajo original P002",
          );
        };
        await openPrintJob();
        await button("Confirmar preparación");
        await openPrintJob();
        await input(".impresiones-modal select", "IMP003");
        await button("Asignar impresora");
        await openPrintJob();
        await button("Iniciar impresión");
        await openPrintJob();
        await input('.impresiones-modal input[type="range"]', "100");
        await button("Actualizar progreso");
        await openPrintJob();
        await input(".impresiones-modal textarea", "Resultado QA aprobado");
        await button("Registrar resultado");
        assert.ok(
          await evaluate(
            `[...document.querySelectorAll('.impresiones-contenedor tbody tr')].find(row=>row.textContent.includes('P002')).textContent.includes('Finalizado')`,
          ),
        );
        await openPrintJob();
        assert.ok(
          await evaluate(
            `document.querySelector('.impresiones-modal').textContent.includes('Resultado QA aprobado')`,
          ),
        );
        await button("Cerrar");
        await navigate("/operario/calculos", ".calculo-material");
        for (const [placeholder, value] of [
          ["Ej. 50", "50"],
          ["Ej. 5", "2"],
          ["Ej. 80000", "80000"],
          ["Ej. 1000", "1000"],
        ])
          await input(
            `.calculo-material [placeholder="${placeholder}"]`,
            value,
          );
        await button("Calcular material");
        assert.ok(
          await evaluate(
            `document.querySelector('.material-results').textContent.includes('100.00 g')`,
          ),
        );
        assert.ok(
          await evaluate(
            `document.querySelector('.material-results').textContent.includes('900.00 g')`,
          ),
        );
        await click(".calculos-tab:nth-of-type(2)");
        for (const [field, value] of [
          ["nombre", "Trabajo QA"],
          ["peso", "100"],
          ["precioKg", "80000"],
          ["tiempo", "2"],
          ["precioKwh", "1000"],
          ["manoObra", "5000"],
          ["otrosGastos", "2000"],
        ])
          await input(`.calculos-content [name="${field}"]`, value);
        await button("Calcular precio");
        assert.equal(
          await evaluate(
            `Number(document.querySelector('.precio-venta-final strong').textContent.replace(/\\D/g,''))`,
          ),
          19890,
        );
        await mobile();
        for (const path of [
          "",
          "impresiones",
          "pedidos",
          "materiales",
          "configuracion",
          "calculos",
        ]) {
          await navigate("/operario/" + path, ".operario-layout");
          await pageHealth(`operator-${path || "inicio"}-mobile`);
        }
        await screenshot("operator-mobile");
        await desktop();
        await navigate("/admin", ".operario-layout");
        assert.ok(
          (await evaluate("location.pathname")).startsWith("/operario"),
        );
        await navigate("/#/operario", ".operario-layout");
        assert.equal(await evaluate("location.pathname"), "/operario");
        await navigate("/operario/inexistente", ".not-found");
        await navigate("/operario", ".operario-layout");
        await logout("operario");
        assert.equal((await stored("carritoPrintSmart")).length, 1);
        assert.equal(
          await evaluate(`localStorage.getItem('printsmart_nombre_operario')`),
          `Operario QA ${stage}`,
        );
        result.limitations.push(
          "Las impresiones, pedidos de ejemplo y solicitudes de reposición del operario conservan el estado local en memoria de su implementación original; no se comprueba envío al backend.",
        );
      },
    );
  }
  await check("Página pública móvil, 404 y ausencia de errores", async () => {
    await mobile();
    await navigate("/", ".public-scope");
    await pageHealth("public-mobile");
    await screenshot("public-mobile");
    await navigate("/#%", ".public-scope");
    await pageHealth("public-malformed-hash");
    await navigate("/ruta-qa-inexistente", ".not-found");
    assert.ok(
      (await evaluate('document.querySelector("h1").textContent')).includes(
        "no encontrada",
      ),
    );
    await pageHealth("404-mobile");
    await screenshot("404");
    await desktop();
    await pause(400);
    assert.deepEqual(result.consoleErrors, [], "Errores JavaScript/consola");
    assert.deepEqual(
      result.networkFailures,
      [],
      "Solicitudes o recursos fallidos",
    );
  });
  result.status = "passed";
  delete result.currentCheck;
} catch (error) {
  result.status = "failed";
  result.error = error.stack || JSON.stringify(error);
  result.checks.push({
    name: result.currentCheck || "preparación",
    status: "failed",
    error: error.message || JSON.stringify(error),
  });
  try {
    result.failurePage = await evaluate(
      `({url:location.href,title:document.title,text:document.body.innerText.slice(0,6000)})`,
    );
    await screenshot("failure");
  } catch {
    /* Mantener el fallo original si el navegador ya se cerró. */
  }
  console.error(result.error);
  process.exitCode = 1;
} finally {
  result.finishedAt = new Date().toISOString();
  await writeFile(
    resolve(output, "result.json"),
    JSON.stringify(result, null, 2),
  );
  ws.close();
}

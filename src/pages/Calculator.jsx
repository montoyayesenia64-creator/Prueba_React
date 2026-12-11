/* GUIA DE UBICACION
 * Módulo: administrador; ruta /admin/calculos.
 * Este archivo: carga local de STL, parámetros, desglose, cotización PDF y creación de pedido.
 * Cambiar aquí: quantity, laborRate, density, grams y quote; readFile y valid para validaciones.
 * También aquí: pdf para el documento; quote entregado a NewJobForm para precargar el pedido.
 * Revisar también: src/utils/calculator.js; src/utils/adminLabor.js; src/components/NewJobForm.jsx.
 * Datos/impacto: materiales del AppProvider; archivo y parámetros en memoria; no cambia fórmulas de cliente u operario.
 * Estilos: src/pages/administrador/Administrador.css; cambiar densidad de resina exige revisar Orders.advance.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/**
 * @file Cotizador: carga STL, parámetros de impresión, desglose y generación de pedido.
 * Mantiene el archivo analizado en memoria; no lo sube ni conserva al abandonar la página.
 */
import { useRef, useState } from "react";
import { useAppData } from "../context/AppContext";
import {
  PageHeader,
  Badge,
  Button,
  Icon,
  Modal,
  EmptyState,
} from "../components/UI";
import { calculateQuote, parseSTL } from "../utils/calculator";
import { formatCOP as money } from "../utils/adminCurrency";
import { DEFAULT_LABOR_RATE_COP } from "../utils/adminLabor";
import {
  USD_TO_COP_RATE,
  USD_TO_COP_RATE_DATE,
  USD_TO_COP_RATE_SOURCE,
  formatPriceReference,
} from "../utils/adminPricing";
import { exportPDF } from "../utils/export";
import NewJobForm from "../components/NewJobForm";

/** @param {{search: string}} props Búsqueda aplicada a materiales y al modelo de biblioteca. */
export default function Calculator({ search }) {
  const { materials, notify, logActivity } = useAppData();
  const [materialId, setMaterialId] = useState(
    () =>
      materials.find((item) => item.type === "Onyx")?.id ||
      materials[0]?.id ||
      "",
  );
  const [infill, setInfill] = useState(45);
  const [layer, setLayer] = useState(0.1);
  const [quantity, setQuantity] = useState(1);
  const [laborRate, setLaborRate] = useState(DEFAULT_LABOR_RATE_COP);
  const [margin, setMargin] = useState(25);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [newJob, setNewJob] = useState(false);
  // input abre/limpia el selector nativo; loadId distingue lecturas consecutivas.
  const input = useRef(null);
  const loadId = useRef(0);
  const material =
    materials.find((item) => item.id === materialId) || materials[0];
  // Densidades aproximadas en g/cm³, usadas para convertir volumen en peso.
  const density =
    { PLA: 1.24, PETG: 1.27, ABS: 1.04, Resina: 1.1, Onyx: 1.2, Nylon: 1.14 }[
      material?.type
    ] || 1.24;
  // Se reserva un 15% para paredes y se aplica relleno al 85% interior.
  // Sin STL, 0.5325 y 1.2 calibran la referencia de 124.5 g al 45% con Onyx.
  const grams = file
    ? file.volumeCm3 * density * (0.15 + (0.85 * infill) / 100)
    : (((124.5 * (0.15 + (0.85 * infill) / 100)) / 0.5325) * density) / 1.2;
  const quantityValid =
    quantity !== "" && Number.isInteger(Number(quantity)) &&
    Number(quantity) >= 1 && Number(quantity) <= 1000;
  const laborRateValid =
    laborRate !== "" && Number.isFinite(Number(laborRate)) &&
    Number(laborRate) >= 0 && Number(laborRate) <= 1000000;
  // Un precio por litro se convierte a su equivalente por kg usando la densidad.
  const pricePerKg =
    material?.unit === "L" ? material.price / density : material?.price || 0;
  // Rango COP/kg de la lista del negocio; vacío si el precio fue editado a mano.
  const priceReference = formatPriceReference(material?.priceReference);
  const quote = calculateQuote({
    grams,
    price: pricePerKg,
    layer,
    quantity: quantityValid ? Number(quantity) : 1,
    materialType: material?.type || "PLA",
    laborRate: laborRateValid ? Number(laborRate) : DEFAULT_LABOR_RATE_COP,
    margin: Number(margin),
  });
  // Además de las restricciones HTML, impide descargar o crear con entradas inválidas.
  const valid =
    !!material &&
    !loading &&
    !error &&
    quantityValid &&
    laborRateValid &&
    margin !== "" &&
    Number.isFinite(quote.total) &&
    quote.total > 0 && quote.total <= 1000000000 &&
    Number(margin) >= 0 &&
    Number(margin) <= 100;
  /**
   * Valida extensión/tamaño, lee el archivo y analiza su volumen sin enviarlo a una API.
   * loadId impide que una lectura anterior sobrescriba una selección más reciente;
   * no cancela la lectura física. El análisis geométrico se ejecuta en el hilo principal.
   * @param {File | undefined} selected Primer archivo del selector o del arrastre.
   */
  const readFile = async (selected) => {
    if (!selected) return;
    const currentLoad = ++loadId.current;
    setError("");
    setLoading(false);
    if (!selected.name.toLowerCase().endsWith(".stl")) {
      setError("Selecciona un archivo con extensión .stl.");
      return;
    }
    if (selected.size > 500 * 1024 * 1024) {
      setError("El archivo supera el tamaño máximo de 500 MB.");
      return;
    }
    setLoading(true);
    try {
      // Permite pintar el estado de carga antes de analizar la malla.
      const buffer = await selected.arrayBuffer();
      const parsed = parseSTL(buffer);
      if (loadId.current === currentLoad) {
        setFile({ name: selected.name, ...parsed });
        notify("STL cargado. La cotización se recalculó con su volumen.");
      }
    } catch (failure) {
      if (loadId.current === currentLoad) {
        setFile(null);
        setError(failure.message);
      }
    } finally {
      if (loadId.current === currentLoad) setLoading(false);
      if (input.current) input.current.value = "";
    }
  };
  /** Exporta la cotización válida e incorpora un evento al historial compartido. */
  const pdf = async () => {
    if (!valid) return;
    setExporting(true);
    try {
      await exportPDF("cotizacion-printsmart", "Cotización de impresión 3D", [
        `Proyecto: ${file?.name || "Modelo de referencia"}`,
        `Material: ${material.name}`,
        "Moneda: COP (pesos colombianos)",
        `Precio del material: ${money(pricePerKg)} por kg${priceReference ? ` (referencia: ${priceReference})` : ""}`,
        `Conversión de máquina/energía USD: 1 USD = ${money(USD_TO_COP_RATE)}. TRM de referencia: ${USD_TO_COP_RATE_DATE}.`,
        `Fuente de la tasa: Superintendencia Financiera de Colombia, ${USD_TO_COP_RATE_SOURCE}`,
        `Cantidad: ${quote.quantity} piezas / Peso por pieza: ${grams.toFixed(2)} g / Peso total: ${quote.grams.toFixed(2)} g`,
        `Relleno: ${infill}% / Capa: ${layer} mm / Material: ${material.type}`,
        `Impresión por pieza: ${quote.printHoursPerUnit.toFixed(2)} h / Impresión total: ${quote.printHours.toFixed(2)} h`,
        `Material: ${money(quote.material)}`,
        `Desgaste de máquina: ${money(quote.machine)}`,
        `Electricidad: ${money(quote.electricity)}`,
        `Mano de obra activa estimada (${quote.laborHours.toFixed(2)} h a ${money(quote.laborRate)}/h): ${money(quote.labor)}`,
        `Trabajo manual: preparación ${quote.laborDetails.setupMinutes} min; acabado ${quote.laborDetails.finishingMinutes.toFixed(1)} min; supervisión ${quote.laborDetails.supervisionMinutes.toFixed(1)} min.`,
        `Recargo sobre costo (${margin}%): ${money(quote.markup)}`,
        `TOTAL ESTIMADO: ${money(quote.total)}`,
        `PRECIO POR PIEZA APROXIMADO: ${money(quote.unitTotal)}`,
        "Estimación orientativa. Validar en un laminador antes de fabricar. Validez: 15 días.",
      ]);
      logActivity(
        "Cotización generada",
        `${file?.name || "Modelo de referencia"} • ${money(quote.total)}`,
        "file-earmark-text",
        "purple",
      );
      notify("Cotización PDF descargada.");
    } catch {
      notify("No fue posible generar el PDF.", "warning");
    } finally {
      setExporting(false);
    }
  };
  const options = materials.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        title="Calculadora de Costos de Impresión (COP)"
        subtitle="Todos los costos y cotizaciones se expresan en pesos colombianos (COP)."
      />
      <p className="field-help">
        Material: precio de lista en COP por kg (punto medio del rango del
        proveedor). Máquina y electricidad: costos de referencia convertidos a COP. Tasa: 1 USD ={" "}
        <strong>{money(USD_TO_COP_RATE)}</strong> ({USD_TO_COP_RATE_DATE.split("-").reverse().join("/")}).{" "}
        <a href={USD_TO_COP_RATE_SOURCE} target="_blank" rel="noreferrer">
          Fuente: Superfinanciera
        </a>
      </p>
      <div className="calculator-grid">
        <div>
          <section className="surface upload-card">
            <div className="card-heading">
              <span className="icon-tile purple">
                <Icon name="file-earmark-binary" />
              </span>
              <Badge tone={loading ? "yellow" : error ? "red" : "green"}>
                {loading ? "ANALIZANDO" : error ? "REVISAR" : "LISTO"}
              </Badge>
            </div>
            <p className="eyebrow">Selección de archivo STL</p>
            <input
              ref={input}
              type="file"
              accept=".stl"
              className="visually-hidden"
              aria-label="Seleccionar archivo STL"
              onChange={(event) => readFile(event.target.files[0])}
            />
            <div
              className={`drop-zone ${dragging ? "dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                readFile(event.dataTransfer.files[0]);
              }}
            >
              <button
                type="button"
                className="upload-icon"
                aria-label="Cargar archivo STL"
                onClick={() => input.current.click()}
              >
                <Icon name={file ? "file-earmark-check" : "arrow-repeat"} />
              </button>
              <p>
                {file ? file.name : "Arrastre el archivo STL o"}{" "}
                {!file && (
                  <button
                    className="text-button underlined"
                    onClick={() => setLibraryOpen(true)}
                  >
                    Explore la Biblioteca
                  </button>
                )}
              </p>
              <small>
                {file
                  ? `${file.triangles.toLocaleString()} triángulos • ${file.volumeCm3.toFixed(2)} cm³`
                  : "Tamaño máximo: 500MB"}
              </small>
              <button
                className="text-button upload-link"
                onClick={() => input.current.click()}
              >
                {file ? "Cambiar archivo" : "Seleccionar desde el equipo"}
              </button>
            </div>
            {error && (
              <p role="alert" className="text-danger mt-2 mb-0">
                {error}
              </p>
            )}
          </section>
          <div className="calculator-options">
            <section className="surface">
              <h2 className="eyebrow">Configuración de material</h2>
              <label className="mt-3 d-block">
                Tipo de Material
                <select
                  className="form-select"
                  value={material?.id || ""}
                  onChange={(event) => setMaterialId(event.target.value)}
                >
                  {options.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                  {material &&
                    !options.some((item) => item.id === material.id) && (
                      <option value={material.id}>{material.name}</option>
                    )}
                </select>
              </label>
              <label className="d-block mt-3">
                Cantidad de piezas
                <input
                  className="form-control"
                  type="number"
                  name="quantity"
                  min="1"
                  max="1000"
                  step="1"
                  value={quantity}
                  aria-invalid={!quantityValid}
                  onChange={(event) => setQuantity(event.target.value)}
                />
              </label>
              {!quantityValid && (
                <p className="field-help text-danger" role="alert">
                  Escribe una cantidad entera entre 1 y 1000 piezas.
                </p>
              )}
              {search && (
                <small className="field-help">
                  {options.length} materiales coinciden con la búsqueda.
                </small>
              )}
              <label className="range-label">
                Densidad de Relleno <strong>{infill}%</strong>
                <input
                  className="form-range"
                  type="range"
                  min="5"
                  max="100"
                  step="1"
                  value={infill}
                  onChange={(event) => setInfill(Number(event.target.value))}
                />
              </label>
              <div className="range-extremes">
                <span>Ligero</span>
                <span>Sólido</span>
              </div>
              <p className="field-help mt-3 mb-0">
                Precio del material:{" "}
                <strong>
                  {money(material?.price || 0)} / {material?.unit || "kg"}
                </strong>
                {material?.unit === "L" && (
                  <> (equivale a {money(pricePerKg)} / kg)</>
                )}
                {priceReference && (
                  <>
                    <br />
                    Referencia de lista: {priceReference}
                  </>
                )}
                <br />
                Peso por pieza: <strong>{grams.toFixed(1)} g</strong>
                <br />
                Peso total del lote: <strong>{quote.grams.toFixed(1)} g</strong>
                <br />
                Impresión por pieza: {quote.printHoursPerUnit.toFixed(2)} h
                <br />
                Impresión total: {quote.printHours.toFixed(2)} h
                <br />
                Densidad: {density} g/cm³
              </p>
            </section>
            <section className="surface">
              <h2 className="eyebrow">Especificaciones técnicas</h2>
              <fieldset className="mt-3">
                <legend>Altura de Capa (mm)</legend>
                <div className="layer-options">
                  {[0.05, 0.1, 0.2].map((value) => (
                    <Button
                      key={value}
                      variant={
                        layer === value ? "primary" : "outline-secondary"
                      }
                      aria-pressed={layer === value}
                      onClick={() => setLayer(value)}
                    >
                      {value.toFixed(2)}
                    </Button>
                  ))}
                </div>
              </fieldset>
              <label className="d-block mt-3">
                Tarifa de mano de obra (COP/h)
                <input
                  type="number"
                  name="laborRate"
                  className="form-control"
                  min="0"
                  max="1000000"
                  step="100"
                  value={laborRate}
                  aria-invalid={!laborRateValid}
                  onChange={(event) => setLaborRate(event.target.value)}
                />
              </label>
              {!laborRateValid && (
                <p className="field-help text-danger" role="alert">
                  Escribe una tarifa entre 0 y 1.000.000 COP/h.
                </p>
              )}
              <p className="field-help">
                Trabajo manual estimado: {quote.laborDetails.totalMinutes.toFixed(1)} min
                ({quote.laborHours.toFixed(2)} h). Tarifa inicial orientativa; ajústala a tu negocio.
              </p>
              <label className="d-block mt-3">
                Recargo sobre costo (%)
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  max="100"
                  value={margin}
                  onChange={(event) => setMargin(event.target.value)}
                />
              </label>
            </section>
          </div>
        </div>
        <section className="surface price-breakdown">
          <h2>Desglose de Precios (COP)</h2>
          <dl className="price-list">
            <div>
              <dt>
                Costo de Material
                <small>
                  {quote.grams.toFixed(1)}g en total @ {money(quote.material / quote.grams)}/g
                  {material?.priceReference?.industrial && " • Cotización industrial"}
                </small>
              </dt>
              <dd>{money(quote.material)}</dd>
            </div>
            <div>
              <dt>
                Desgaste de Máquina
                <small>
                  {Math.floor(quote.printHours)}h{" "}
                  {Math.round((quote.printHours % 1) * 60)}m tiempo imp.
                </small>
              </dt>
              <dd>{money(quote.machine)}</dd>
            </div>
            <div>
              <dt>
                Electricidad<small>Tarifa Industrial (SLA)</small>
              </dt>
              <dd>{money(quote.electricity)}</dd>
            </div>
            <div>
              <dt>
                Mano de obra del lote
                <small>
                  {quote.laborDetails.totalMinutes.toFixed(1)} min de trabajo activo
                  a {money(quote.laborRate)}/h
                </small>
              </dt>
              <dd>{money(quote.labor)}</dd>
            </div>
            <div className="margin-line">
              <dt>MARGEN ({margin || 0}%)</dt>
              <dd>+{money(quote.markup)}</dd>
            </div>
          </dl>
          <p className="field-help">
            Preparación del lote: {quote.laborDetails.setupMinutes} min.
            Acabado: {quote.laborDetails.finishingMinutes.toFixed(1)} min.
            Supervisión: {quote.laborDetails.supervisionMinutes.toFixed(1)} min.
            La preparación se comparte entre las piezas; el acabado considera peso,
            material y capa, y la supervisión estima el 2 % del tiempo de impresión.
          </p>
          <div className="quote-total">
            <span>Total estimado del lote ({quote.quantity} piezas, COP)</span>
            <strong>{money(quote.total)}</strong>
            <small>Por pieza, aproximadamente: {money(quote.unitTotal)}</small>
            <small>
              Tiempo Estimado:{" "}
              {Math.max(1, Math.ceil(quote.printHours / 8)) + 1} Días Hábiles
            </small>
          </div>
          <Button
            className="w-100 mt-3"
            icon="file-earmark-text"
            disabled={!valid || exporting}
            onClick={pdf}
          >
            {exporting ? "GENERANDO..." : "GENERAR COTIZACIÓN OFICIAL"}
          </Button>
          <Button
            className="w-100 mt-2"
            variant="outline-primary"
            icon="bag-plus"
            disabled={!valid}
            onClick={() => setNewJob(true)}
          >
            Crear pedido con esta cotización
          </Button>
          <p className="field-help mt-3 mb-0">
            Estimación orientativa. El consumo real depende de soportes,
            orientación y laminado.
          </p>
        </section>
      </div>
      {libraryOpen && (
        <Modal
          title="Biblioteca de modelos"
          onClose={() => setLibraryOpen(false)}
        >
          <p className="muted">
            Selecciona un modelo de referencia o carga tu archivo STL.
          </p>
          {!search ||
          "engranaje helicoidal modelo referencia".includes(
            search.toLowerCase(),
          ) ? (
            <button
              className="library-item"
              onClick={() => {
                setFile(null);
                setError("");
                setLibraryOpen(false);
                setInfill(45);
                notify("Modelo de referencia seleccionado.");
              }}
            >
              <span className="icon-tile purple">
                <Icon name="gear-wide-connected" />
              </span>
              <span>
                <strong>Engranaje Helicoidal v2</strong>
                <small>Modelo de referencia • 124.5 g con Onyx al 45%</small>
              </span>
            </button>
          ) : (
            <EmptyState />
          )}
          <Button
            icon="upload"
            variant="outline-primary"
            className="mt-3"
            onClick={() => {
              setLibraryOpen(false);
              input.current.click();
            }}
          >
            Cargar mi STL
          </Button>
        </Modal>
      )}
      {newJob && (
        <Modal
          title="Crear pedido desde cotización"
          onClose={() => setNewJob(false)}
        >
          <NewJobForm
            onClose={() => setNewJob(false)}
            quote={{
              ...quote,
              margin: Number(margin),
              material: material.name,
              model:
                file?.name?.replace(/\.stl$/i, "") || "Engranaje Helicoidal v2",
            }}
          />
        </Modal>
      )}
    </>
  );
}

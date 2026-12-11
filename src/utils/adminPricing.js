/* GUIA DE UBICACION
 * Módulo: administrador; precios de materiales en COP y conversión de tarifas USD a COP.
 * Este archivo: lista de precios COP por kg, tasa fechada, redondeo y migración de materiales.
 * Cambiar aquí: MATERIAL_PRICE_LIST para actualizar rangos COP/kg de cada material.
 * También: USD_TO_COP_RATE (solo máquina/energía y materiales marcados en USD).
 * También: normalizeAdminMaterials aplica la lista COP a semillas antiguas y conserva el stock.
 * Revisar también: src/utils/calculator.js; src/data/initialData.js; src/context/AppProvider.jsx.
 * Alcance: no modifica pedidos existentes ni datos de cliente, operario o técnico.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
import { formatCOP } from "./adminCurrency.js";

// TRM verificada de la Superintendencia Financiera: 11 de diciembre de 2026.
export const USD_TO_COP_RATE = 3530.93;
export const USD_TO_COP_RATE_DATE = "2026-12-11";
export const USD_TO_COP_RATE_SOURCE =
  "https://www.superfinanciera.gov.co/CargaDriver/";

/** Densidad usada para expresar en litros un precio de resina dado por kg (igual que Orders). */
export const RESIN_DENSITY_KG_PER_L = 1.1;

/** Fecha de la lista de precios COP entregada por el negocio. */
export const MATERIAL_PRICE_LIST_DATE = "2026-12-11";

/**
 * Precios de referencia en COP por kilogramo, según la lista del negocio.
 * - min/max: rango del mercado; el precio aplicado es el punto medio.
 * - Solo min ("desde"): se aplica el mínimo.
 * - industrial: sin precio de lista; reference es un estimado editable.
 */
export const MATERIAL_PRICE_LIST = Object.freeze({
  "PLA Carbon Fiber": { min: 90000, max: 188000 },
  "PETG Neon Orange": { min: 83900, max: 137000 },
  "Tough Resin V4": { min: 330000, max: null },
  "Onyx Fibra de Carbono": { industrial: true, reference: 1483000 },
  "ABS Industrial White": { min: 75000, max: 92000 },
  "PLA Silver Metallic": { min: 92500, max: 100000 },
  "ABS Premium": { min: 72200, max: 86600 },
});

/** Redondea cada rubro a centavos y compensa la representación binaria de los decimales. */
export function roundCOP(value) {
  if (!Number.isFinite(value)) throw new Error("El importe debe ser un número finito.");
  return Math.round((value + Number.EPSILON * Math.max(1, Math.abs(value))) * 100) / 100;
}

/** Convierte un importe expresado en USD con la tasa de referencia fechada. */
export function convertUSDToCOP(value) {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("El importe en USD debe ser un número finito.");
  return roundCOP(value * USD_TO_COP_RATE);
}

/** Precio COP/kg aplicado para una entrada de la lista (punto medio, mínimo o referencia). */
export function listPricePerKg(entry) {
  if (!entry) return null;
  if (entry.industrial) return entry.reference;
  if (Number.isFinite(entry.max)) return roundCOP((entry.min + entry.max) / 2);
  return entry.min;
}

/** Precio por kg de la lista para el material indicado, o null si no figura en ella. */
export function materialListPricePerKg(name) {
  return listPricePerKg(MATERIAL_PRICE_LIST[name]);
}

/** Expresa un precio COP/kg en la unidad de inventario del material (kg o L). */
function priceForUnit(pricePerKg, unit) {
  return unit === "L" ? roundCOP(pricePerKg * RESIN_DENSITY_KG_PER_L) : pricePerKg;
}

/**
 * Devuelve una copia con precio COP de la lista y su referencia; conserva stock y demás datos.
 * Si el nombre no figura en la lista, devuelve el material sin cambios.
 */
export function applyMaterialListPrice(material) {
  const entry = MATERIAL_PRICE_LIST[material?.name];
  if (!entry) return material;
  const result = {
    ...material,
    price: priceForUnit(listPricePerKg(entry), material.unit),
    currency: "COP",
    priceReference: {
      basis: "kg",
      min: entry.min ?? null,
      max: entry.max ?? null,
      industrial: !!entry.industrial,
      date: MATERIAL_PRICE_LIST_DATE,
    },
  };
  delete result.priceConversion;
  return result;
}

/** Texto legible del rango de referencia guardado en un material, o "" si no tiene. */
export function formatPriceReference(reference) {
  if (!reference || typeof reference !== "object") return "";
  if (reference.industrial)
    return "Cotización industrial (precio de referencia estimado)";
  const min = Number.isFinite(reference.min) ? formatCOP(reference.min, 0) : "";
  if (!min) return "";
  return Number.isFinite(reference.max)
    ? `${min} – ${formatCOP(reference.max, 0)} por kg`
    : `Desde ${min} por kg`;
}

/** Material nuevo de la lista COP; se añade a inventarios antiguos al migrarlos. */
export const ABS_PREMIUM_MATERIAL = Object.freeze({
  id: "MAT-007",
  name: "ABS Premium",
  detail: "1.75mm • Premium",
  supplier: "eSUN",
  type: "ABS",
  color: "#f1f0ea",
  stock: 6,
  reorder: 3,
  unit: "kg",
  expiry: "2027-08-31",
});

// Identidad y precio exactos de las semillas originales en USD, para reconocerlas al migrar.
const legacyMaterials = [
  ["MAT-001", "PLA Carbon Fiber", "kg", 45],
  ["MAT-002", "PETG Neon Orange", "kg", 32.5],
  ["MAT-003", "Tough Resin V4", "L", 175],
  ["MAT-004", "Onyx Fibra de Carbono", "kg", 420],
  ["MAT-005", "ABS Industrial White", "kg", 28],
  ["MAT-006", "PLA Silver Metallic", "kg", 38],
];

const matchesLegacy = (material, price) =>
  legacyMaterials.some(
    ([id, name, unit, legacyPrice]) =>
      material.id === id && material.name === name &&
      material.unit === unit && price === legacyPrice,
  );

/** Asigna un ID MAT-### libre si el preferido ya está ocupado. */
function uniqueId(materials, preferred) {
  const ids = new Set(materials.map((material) => material?.id));
  if (!ids.has(preferred)) return preferred;
  let next = 7;
  while (ids.has(`MAT-${String(next).padStart(3, "0")}`)) next++;
  return `MAT-${String(next).padStart(3, "0")}`;
}

/**
 * Migra a la lista COP las semillas originales (en USD o convertidas por TRM sin editar),
 * convierte por TRM los materiales propios marcados en USD y añade ABS Premium una sola vez.
 * Respeta precios COP editados y registros añadidos. Es idempotente.
 */
export function normalizeAdminMaterials(materials) {
  if (!Array.isArray(materials)) return materials;
  let changed = false;
  let migratedSeeds = false;
  const normalized = materials.map((material) => {
    if (!material || typeof material !== "object" || Array.isArray(material))
      return material;
    if (!Number.isFinite(material.price)) return material;
    const legacyUSD = !material.currency && matchesLegacy(material, material.price);
    const autoConverted =
      material.currency === "COP" &&
      material.priceConversion?.from === "USD" &&
      matchesLegacy(material, material.priceConversion.originalPrice);
    if (legacyUSD || autoConverted) {
      changed = true;
      migratedSeeds = true;
      return applyMaterialListPrice(material);
    }
    if (material.currency !== "USD") return material;
    changed = true;
    return {
      ...material,
      price: convertUSDToCOP(material.price),
      currency: "COP",
      priceConversion: {
        from: "USD",
        originalPrice: material.price,
        rate: USD_TO_COP_RATE,
        date: USD_TO_COP_RATE_DATE,
      },
    };
  });
  if (
    migratedSeeds &&
    !normalized.some((material) => material?.name === ABS_PREMIUM_MATERIAL.name)
  )
    normalized.push(
      applyMaterialListPrice({
        ...ABS_PREMIUM_MATERIAL,
        id: uniqueId(normalized, ABS_PREMIUM_MATERIAL.id),
      }),
    );
  return changed ? normalized : materials;
}

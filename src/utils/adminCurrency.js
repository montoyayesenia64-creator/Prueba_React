/* GUIA DE UBICACION
 * Módulo: administrador; moneda única COP.
 * Este archivo: constantes, formato colombiano y normalización de ajustes monetarios.
 * Cambiar aquí: formatCOP para presentación; normalizeAdminSettings para compatibilidad de ajustes.
 * Revisar también: src/context/AppProvider.jsx; src/pages/Settings.jsx; tests/admin-currency.test.js.
 * Alcance: conserva importes y preferencias; no aplica tipos de cambio ni modifica otros perfiles.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
export const ADMIN_CURRENCY = "COP";
export const ADMIN_CURRENCY_SYMBOL = "$";
export const ADMIN_CURRENCY_LOCALE = "es-CO";

/** Mantiene los demás ajustes y deja intactas entradas de tipo incompatible. */
export function normalizeAdminSettings(settings) {
  if (!settings || typeof settings !== "object" || Array.isArray(settings))
    return settings;
  if (
    settings.currency === ADMIN_CURRENCY &&
    settings.symbol === ADMIN_CURRENCY_SYMBOL
  )
    return settings;
  return {
    ...settings,
    currency: ADMIN_CURRENCY,
    symbol: ADMIN_CURRENCY_SYMBOL,
  };
}

/** Usa COP explícito y separadores colombianos, incluso con otra región elegida. */
export function formatCOP(value, digits = 2) {
  return new Intl.NumberFormat(ADMIN_CURRENCY_LOCALE, {
    style: "currency",
    currency: ADMIN_CURRENCY,
    currencyDisplay: "code",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Presenta los importes al final de eventos antiguos sin modificar su texto guardado. */
export function formatAdminActivityDescription(description) {
  if (typeof description !== "string") return description;
  const match = description.match(
    /^(.*•\s*)(?:US\$|COP|USD|EUR|MXN|\$|€)\s*(-?[\d.,]+)(?:\s+(?:COP|USD|EUR|MXN))?$/,
  );
  if (!match) return description;
  const amount = match[2];
  const decimal = /[.,]\d{2}$/.test(amount);
  const integer = decimal ? amount.slice(0, -3) : amount;
  // Solo se aceptan enteros o agrupaciones de miles reconocibles del formato anterior.
  if (!/^-?(?:\d+|\d{1,3}(?:[.,]\d{3})+)$/.test(integer))
    return description;
  const normalized =
    integer.replace(/[.,]/g, "") + (decimal ? "." + amount.slice(-2) : "");
  const value = Number(normalized);
  return Number.isFinite(value) ? match[1] + formatCOP(value) : description;
}

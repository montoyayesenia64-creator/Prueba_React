/* GUIA DE UBICACION
 * Módulo: administrador; semillas y serie financiera de demostración.
 * Este archivo: initialMaterials, initialOrders, initialUsers, initialActivity, initialSettings y reportData.
 * Cambiar aquí: la colección correspondiente para ejemplos, campos iniciales o preferencias por defecto.
 * También aquí: reportData alimenta Reports; las semillas de entidades las utiliza AppProvider.
 * Revisar también: src/context/AppProvider.jsx; src/utils/persistence.js; formulario y página de cada entidad.
 * Datos/impacto: modificar una semilla no actualiza arrays existentes en localStorage; definir compatibilidad o migración.
 * Reglas: material de pedido se referencia por nombre; reportData es una serie fija de 2023, no ventas reales.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
import {
  ADMIN_CURRENCY,
  ADMIN_CURRENCY_SYMBOL,
  formatCOP,
} from "../utils/adminCurrency.js";
import {
  ABS_PREMIUM_MATERIAL,
  applyMaterialListPrice,
} from "../utils/adminPricing.js";

/**
 * @file Semillas utilizadas cuando localStorage no contiene datos recuperables.
 * AppProvider las toma como estado inicial; los formularios crean nuevas colecciones
 * en lugar de modificar estas constantes. Ningún registro procede de un servicio real.
 *
 * Esquemas principales:
 * - Material: id, name, detail, supplier, type, color hexadecimal, stock, reorder,
 *   price por unidad, unit (kg/L) y expiry en formato YYYY-MM-DD.
 * - Pedido: id PP, client/contact, model, margin (recargo), status, amount,
 *   material por nombre, weight en gramos, hours y createdAt ISO.
 * - Usuario: id, name, email, role, status, activity y color del avatar.
 * - Actividad: id, title, description, time (texto), icon y tone.
 */
/** Materiales iniciales; stock y re-pedido comparten la unidad de cada registro.
 * El precio COP sale de MATERIAL_PRICE_LIST (src/utils/adminPricing.js). */
export const initialMaterials = [
  {
    id: "MAT-001",
    name: "PLA Carbon Fiber",
    detail: "1.75mm • Premium",
    supplier: "Proto-Pasta Inc.",
    type: "PLA",
    color: "#1e293b",
    stock: 12.5,
    reorder: 5,
    unit: "kg",
    expiry: "2027-10-01",
  },
  {
    id: "MAT-002",
    name: "PETG Neon Orange",
    detail: "2.85mm • Alta Resistencia",
    supplier: "Filamentum",
    type: "PETG",
    color: "#ff7916",
    stock: 2.1,
    reorder: 3,
    unit: "kg",
    expiry: "2026-12-01",
  },
  {
    id: "MAT-003",
    name: "Tough Resin V4",
    detail: "SLA • Grado Ingeniería",
    supplier: "Formlabs",
    type: "Resina",
    color: "#9255ff",
    stock: 5,
    reorder: 2,
    unit: "L",
    expiry: "2026-12-10",
  },
  {
    id: "MAT-004",
    name: "Onyx Fibra de Carbono",
    detail: "1.75mm • Industrial",
    supplier: "Markforged",
    type: "Onyx",
    color: "#500088",
    stock: 8.4,
    reorder: 4,
    unit: "kg",
    expiry: "2027-06-30",
  },
  {
    id: "MAT-005",
    name: "ABS Industrial White",
    detail: "1.75mm • Uso técnico",
    supplier: "Polymaker",
    type: "ABS",
    color: "#d5d9e2",
    stock: 1.5,
    reorder: 3,
    unit: "kg",
    expiry: "2027-02-10",
  },
  {
    id: "MAT-006",
    name: "PLA Silver Metallic",
    detail: "1.75mm • Acabado metálico",
    supplier: "Prusament",
    type: "PLA",
    color: "#98a2b3",
    stock: 0.8,
    reorder: 2,
    unit: "kg",
    expiry: "2026-12-15",
  },
  ABS_PREMIUM_MATERIAL,
].map(applyMaterialListPrice);
/** Pedidos de ejemplo enlazados con materiales por nombre; comienzan pendientes. */
export const initialOrders = [
  {
    id: "PP-9382",
    client: "Industrial Tech S.A.",
    contact: "Juan Pérez",
    model: "Engranaje Helicoidal v2",
    margin: 42.5,
    status: "Pendiente técnico",
    amount: 1250,
    material: "PLA Carbon Fiber",
    weight: 124.5,
    hours: 14.37,
    createdAt: "2026-11-15T09:30:00-05:00",
  },
  {
    id: "PP-9383",
    client: "BioLab Medical",
    contact: "Laura Gómez",
    model: "Soporte Micro-fluídico",
    margin: 18.2,
    status: "Pendiente finanzas",
    amount: 820,
    material: "Tough Resin V4",
    weight: 86,
    hours: 8,
    createdAt: "2026-11-16T10:00:00-05:00",
  },
  {
    id: "PP-9384",
    client: "AutoParts Nord",
    contact: "Roberto Díaz",
    model: "Prototipo Carcasa E1",
    margin: 35,
    status: "Pendiente técnico",
    amount: 2100,
    material: "Onyx Fibra de Carbono",
    weight: 215,
    hours: 18,
    createdAt: "2026-11-17T11:00:00-05:00",
  },
];
/** Perfiles de ejemplo; USR-001 identifica al administrador principal protegido en la UI. */
export const initialUsers = [
  {
    id: "USR-001",
    name: "Camilo Zambrano",
    email: "camilo@printsmart3d.com",
    role: "Admin",
    status: "En línea",
    activity: "Ahora mismo",
    color: "#8337f5",
  },
  {
    id: "USR-002",
    name: "yesenia montoya",
    email: "yesenia.montoya@printsmart3d.com",
    role: "Operador",
    status: "Ausente",
    activity: "Hace 5 minutos",
    color: "#00867d",
  },
  {
    id: "USR-003",
    name: "Eilin Martin",
    email: "eilin.martin@printsmart3d.com",
    role: "Cliente",
    status: "En línea",
    activity: "Hace 15 minutos",
    color: "#2368ff",
  },
  {
    id: "USR-004",
    name: "jade cupitra",
    email: "jade.cupitra@printsmart3d.com",
    role: "Operador",
    status: "Suspendido",
    activity: "12 de mayo, 2023",
    color: "#ff4149",
  },
];
/** Eventos históricos ilustrativos; sus textos de tiempo no se recalculan con un reloj. */
export const initialActivity = [
  {
    id: "ACT-001",
    title: "Nuevo Pedido #42981",
    description: `Aero Engineering Ltd • ${formatCOP(4200)}`,
    time: "Hace 12 minutos",
    icon: "bag-plus",
    tone: "blue",
  },
  {
    id: "ACT-002",
    title: "Trabajo Completado: Unidad 04",
    description: "Lote B Implantes Médicos • 48 unidades",
    time: "Hace 1 hora",
    icon: "check-circle",
    tone: "green",
  },
  {
    id: "ACT-003",
    title: "Advertencia de Calibración",
    description: "Unidad 03: Desviación alineación láser",
    time: "Hace 3 horas",
    icon: "exclamation-triangle",
    tone: "red",
  },
  {
    id: "ACT-004",
    title: "Reposición de Material",
    description: "Añadidos 50kg de PLA+ Fibra Carbono",
    time: "Hace 4 horas",
    icon: "box-arrow-in-down",
    tone: "yellow",
  },
];
/**
 * Preferencias por defecto. La moneda administrativa es COP; la región configura
 * fechas. maintenance permite vista previa; 2FA/IP y capacidad son de demostración.
 */
export const initialSettings = {
  currency: ADMIN_CURRENCY,
  symbol: ADMIN_CURRENCY_SYMBOL,
  language: "es-CO",
  timezone: "America/Bogota",
  maintenance: false,
  enforce2fa: true,
  ipWhitelist: false,
  optimized: false,
};
/** Serie financiera fija de 2023; Reports filtra y agrega estas filas en memoria. */
export const reportData = [
  {
    month: "Jul",
    income: 117000,
    expenses: 44000,
    client: "Industrial Tech S.A.",
  },
  { month: "Ago", income: 142000, expenses: 57000, client: "BioLab Medical" },
  { month: "Sep", income: 95200, expenses: 37000, client: "AutoParts Nord" },
  {
    month: "Oct",
    income: 183000,
    expenses: 71000,
    client: "Industrial Tech S.A.",
  },
];

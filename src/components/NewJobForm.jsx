/* GUIA DE UBICACION
 * Módulo: administrador; alta de pedido desde el menú global o una cotización.
 * Este archivo: formulario compartido que crea pedidos en estado Pendiente técnico.
 * Cambiar aquí: form, change, controles y submit para campos, validaciones y conversión de números.
 * También aquí: quote precarga valores al montar; submit genera ID local y navega a /admin/pedidos.
 * Revisar también: src/pages/Calculator.jsx para quote; src/pages/Orders.jsx para detalle y CSV.
 * Datos/impacto: guarda cantidad y totales del lote; conserva mano de obra de la cotización sin recalcularla en el formulario.
 * Estilos: src/pages/administrador/Administrador.css; ejemplos y esquema en src/data/initialData.js.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/** @file Formulario reutilizado por el menú global y por la calculadora de costos. */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { Button } from "./UI";
/**
 * Crea un pedido pendiente de revisión técnica y navega a su pantalla de gestión.
 * Los valores de quote se precargan al montar y sus parámetros económicos quedan de solo lectura.
 * @param {object} props Opciones del formulario.
 * @param {() => void} props.onClose Cierra el diálogo que contiene el formulario.
 * @param {{model?: string, material?: string, total?: number, quantity?: number,
 * grams?: number, gramsPerUnit?: number, printHours?: number, printHoursPerUnit?: number,
 * laborHours?: number, laborRate?: number, labor?: number, margin?: number}} [props.quote]
 * Cotización opcional; grams y printHours ya son totales de todas las piezas.
 */
export default function NewJobForm({ onClose, quote }) {
  const { materials, setOrders, logActivity, notify } = useAppData();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    client: "",
    contact: "",
    model: quote?.model || "",
    material: quote?.material || materials[0]?.name || "",
    quantity: quote?.quantity || 1,
    amount: quote?.total?.toFixed(2) || "",
    weight: quote?.grams?.toFixed(2) || "124.5",
    hours: quote?.printHours?.toFixed(2) || "14.37",
    margin: quote?.margin ?? 25,
  });
  // name identifica la propiedad; los inputs numéricos se mantienen como texto al editar.
  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });
  /** Valida referencias, convierte cantidades a números y registra el nuevo pedido. */
  const submit = (event) => {
    event.preventDefault();
    if (!form.client.trim() || !form.model.trim())
      return notify("Completa el cliente y el nombre del modelo.", "warning");
    if (!materials.some((material) => material.name === form.material))
      return notify("Selecciona un material del inventario.", "warning");
    const quantity = Number(form.quantity);
    if (
      !Number.isFinite(quantity) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 1000
    )
      return notify(
        "La cantidad debe ser un entero entre 1 y 1000 piezas.",
        "warning",
      );
    const numeric = {
      amount: Number(form.amount),
      weight: Number(form.weight),
      hours: Number(form.hours),
      margin: Number(form.margin),
    };
    if (
      [form.amount, form.weight, form.hours, form.margin].some(
        (value) => value === "",
      ) ||
      !Object.values(numeric).every(Number.isFinite) ||
      numeric.amount < 0.01 ||
      numeric.amount > 1000000000 ||
      numeric.weight < 0.01 ||
      numeric.weight > 1000000000 ||
      numeric.hours < 0.01 ||
      numeric.hours > 10000000 ||
      numeric.margin < 0 ||
      numeric.margin > 100
    )
      return notify(
        "Revisa los valores numéricos y los límites del peso, tiempo, cotización y recargo.",
        "warning",
      );
    // Conserva las bases de la cotización; los pedidos manuales no inventan estos datos.
    const quoteDetails = quote
      ? Object.fromEntries(
          ["gramsPerUnit", "printHoursPerUnit", "laborHours", "laborRate", "labor"]
            .filter((key) => Number.isFinite(quote[key]))
            .map((key) => [key, quote[key]]),
        )
      : {};
    const createdAt = new Date().toISOString();
    // El ID continúa la secuencia PP; este contador local no coordina varios clientes.
    setOrders((previous) => [
      ...previous,
      {
        ...form,
        ...quoteDetails,
        client: form.client.trim(),
        model: form.model.trim(),
        id: `PP-${Math.max(9384, ...previous.map((item) => Number(item.id.replace("PP-", "")) || 0)) + 1}`,
        amount: numeric.amount,
        quantity,
        weight: numeric.weight,
        hours: numeric.hours,
        margin: numeric.margin,
        status: "Pendiente técnico",
        createdAt,
      },
    ]);
    logActivity(
      "Nuevo trabajo de impresión",
      `${form.client} • ${form.model}`,
      "bag-plus",
      "blue",
    );
    notify("Trabajo creado. Ya puedes revisarlo en Pedidos.");
    onClose();
    navigate("/admin/pedidos");
  };
  return (
    <form onSubmit={submit} className="form-stack">
      <label>
        Cliente
        <input
          autoFocus
          required
          maxLength="100"
          className="form-control"
          name="client"
          value={form.client}
          onChange={change}
          placeholder="Empresa o nombre del cliente"
        />
      </label>
      <label>
        Contacto
        <input
          className="form-control"
          maxLength="100"
          name="contact"
          value={form.contact}
          onChange={change}
          placeholder="Persona responsable"
        />
      </label>
      <label>
        Modelo / proyecto
        <input
          required
          maxLength="120"
          className="form-control"
          name="model"
          value={form.model}
          onChange={change}
          placeholder="Ej. Engranaje Helicoidal v3"
        />
      </label>
      <label>
        Material
        <select
          required
          className="form-select"
          name="material"
          value={form.material}
          onChange={change}
          disabled={!!quote}
        >
          {materials.map((item) => (
            <option key={item.id}>{item.name}</option>
          ))}
        </select>
      </label>
      <label>
        Cantidad de piezas
        <input
          required
          className="form-control"
          type="number"
          min="1"
          max="1000"
          step="1"
          name="quantity"
          value={form.quantity}
          onChange={change}
          readOnly={!!quote}
        />
      </label>
      <p className="field-help">
        {quote
          ? "La cantidad y los valores proceden de la cotización. Para cambiarlos, vuelve a Cálculos."
          : "Introduce el peso, el tiempo y la cotización totales de todas las piezas del lote."}
      </p>
      <div className="row g-3">
        <label className="col-6">
          Peso total estimado (g)
          <input
            required
            className="form-control"
            type="number"
            min="0.01"
            max="1000000000"
            step="0.01"
            name="weight"
            value={form.weight}
            onChange={change}
            readOnly={!!quote}
          />
        </label>
        <label className="col-6">
          Impresión total (horas)
          <input
            required
            className="form-control"
            type="number"
            min="0.01"
            max="10000000"
            step="0.01"
            name="hours"
            value={form.hours}
            onChange={change}
            readOnly={!!quote}
          />
        </label>
        <label className="col-6">
          Cotización total (COP)
          <input
            required
            className="form-control"
            type="number"
            min="0.01"
            max="1000000000"
            step="0.01"
            name="amount"
            value={form.amount}
            onChange={change}
            readOnly={!!quote}
          />
        </label>
        <label className="col-6">
          Recargo sobre costo (%)
          <input
            required
            className="form-control"
            type="number"
            min="0"
            max="100"
            step="0.1"
            name="margin"
            value={form.margin}
            onChange={change}
            readOnly={!!quote}
          />
        </label>
      </div>
      <div className="dialog-actions">
        <Button variant="outline-secondary" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="plus-lg">
          Crear trabajo
        </Button>
      </div>
    </form>
  );
}

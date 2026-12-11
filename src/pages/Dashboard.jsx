/* GUIA DE UBICACION
 * Módulo: administrador; ruta /admin/dashboard.
 * Este archivo: indicadores ejecutivos, búsqueda, gráfico y PDF del panel.
 * Cambiar aquí: addedRevenue, active, stock e income para las tarjetas; days y factor para periodos.
 * También aquí: matches y filteredActivity para búsquedas; pdf y series del gráfico para salidas.
 * Revisar también: src/context/AppProvider.jsx; src/components/BarChart.jsx; src/components/ActivityList.jsx.
 * Datos/impacto: combina registros administrativos locales con bases históricas de ejemplo.
 * Estilos: src/pages/administrador/Administrador.css; no es el dashboard técnico ni el del cliente.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/**
 * @file Resumen ejecutivo con agregados de ejemplo y cambios del estado local.
 * La telemetría, variaciones y serie histórica son ilustrativas; no hay conexión
 * con impresoras ni una consulta de ingresos históricos a un servidor.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { initialMaterials } from "../data/initialData";
import {
  Button,
  PageHeader,
  StatCard,
  Modal,
  EmptyState,
} from "../components/UI";
import ActivityList from "../components/ActivityList";
import BarChart from "../components/BarChart";
import { exportPDF } from "../utils/export";
/**
 * @param {{search: string, onHistory: () => void}} props Búsqueda y apertura del historial.
 */
export default function Dashboard({ search, onHistory }) {
  const { orders, materials, activity, money, notify } = useAppData();
  const [days, setDays] = useState(30);
  const [dateOpen, setDateOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  // El ingreso de trabajos completados se suma a la base de 28.500.000 del ejemplo.
  const addedRevenue = orders
    .filter((item) => item.status === "Completado")
    .reduce((sum, item) => sum + item.amount, 0);
  const active =
    25 +
    orders.filter((item) => !["Completado", "Rechazado"].includes(item.status))
      .length;
  // Compara stock actual con la semilla para aplicar la variación al agregado 428.5 kg.
  // Se excluyen litros: no se pueden sumar unidades de volumen a kilogramos.
  const initialStock = initialMaterials
    .filter((item) => item.unit === "kg")
    .reduce((sum, item) => sum + item.stock, 0);
  const stock =
    428.5 +
    materials
      .filter((item) => item.unit === "kg")
      .reduce((sum, item) => sum + item.stock, 0) -
    initialStock;
  // Los periodos escalan los datos de ejemplo; no filtran una serie fechada real.
  const factor = days / 30;
  const income = (28500000 + addedRevenue) * factor;
  const filteredActivity = activity.filter((item) =>
    `${item.title} ${item.description}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  // Une coincidencias de pedidos y materiales con enlaces a su módulo de gestión.
  const matches = search.trim()
    ? [
        ...orders
          .filter((item) =>
            `${item.id} ${item.client} ${item.model}`
              .toLowerCase()
              .includes(search.toLowerCase()),
          )
          .map((item) => ({
            text: `${item.id} • ${item.client} • ${item.model}`,
            path: "/pedidos",
          })),
        ...materials
          .filter((item) =>
            `${item.name} ${item.supplier}`
              .toLowerCase()
              .includes(search.toLowerCase()),
          )
          .map((item) => ({
            text: `${item.name} • ${item.stock} ${item.unit}`,
            path: "/materiales",
          })),
      ]
    : [];
  /** Exporta los indicadores actuales y la actividad que coincide con la búsqueda. */
  const pdf = async () => {
    setExporting(true);
    try {
      await exportPDF("dashboard-printsmart", "Dashboard Ejecutivo", [
        "Moneda: COP (pesos colombianos)",
        `Periodo de demostración: últimos ${days} días`,
        `Ingresos totales: ${money(income, 0)}`,
        `Pedidos activos: ${active}`,
        `Stock: ${stock.toFixed(1)} kg`,
        "Salud del sistema: 99.8% (dato de demostración)",
        ...filteredActivity.map((item) => `${item.title}: ${item.description}`),
      ]);
      notify("Reporte PDF descargado.");
    } catch {
      notify("No se pudo generar el PDF.", "warning");
    } finally {
      setExporting(false);
    }
  };
  return (
    <>
      <PageHeader
        title="Dashboard Ejecutivo"
        subtitle="Analítica de precisión y visión general de fabricación en tiempo real."
      >
        <Button
          icon="calendar3"
          variant="outline-primary"
          onClick={() => setDateOpen(true)}
        >
          Últimos {days} Días
        </Button>
        <Button icon="download" disabled={exporting} onClick={pdf}>
          {exporting ? "Generando..." : "Exportar PDF"}
        </Button>
      </PageHeader>
      <div className="stats-grid">
        <StatCard
          label="Ingresos totales (COP)"
          value={money(income, 0)}
          icon="currency-dollar"
          change="+12.5%"
        />
        <StatCard
          label="Pedidos activos"
          value={`${active} Trabajos`}
          icon="printer"
          tone="blue"
          change="+4"
        />
        <StatCard
          label="Stock de material"
          value={`${stock.toFixed(1)} kg`}
          icon="box-seam"
          tone="orange"
          change="-8.2%"
          changeTone="red"
        />
        <StatCard
          label="Salud del sistema"
          value="99.8%"
          icon="shield-check"
          tone="green"
          change="Óptimo"
        />
      </div>
      {search.trim() && (
        <section className="surface search-results">
          <h2>Resultados de búsqueda</h2>
          {matches.length ? (
            matches.map((item) => (
              <Link key={item.text} to={"/admin" + item.path}>
                {item.text}
              </Link>
            ))
          ) : (
            <EmptyState />
          )}
        </section>
      )}
      <div className="dashboard-grid">
        <BarChart
          title="Crecimiento de Ingresos (COP)"
          labels={["ENE", "FEB", "MAR", "ABR", "MAY", "JUN"]}
          max={160000}
          series={[
            {
              label: "Ingresos 2024",
              color: "#3e0969",
              values: [38000, 52000, 95000, 72000, 110000, 142000].map(
                (value) => value * factor,
              ),
            },
            {
              label: "Proyección",
              color: "#c5b4ff",
              values: [42000, 58000, 88000, 80000, 125000, 155000].map(
                (value) => value * factor,
              ),
            },
          ]}
        />
        <section className="surface recent-activity">
          <div className="card-heading">
            <h2>Actividad Reciente</h2>
            <button className="text-button" onClick={onHistory}>
              Ver Todo
            </button>
          </div>
          <ActivityList items={filteredActivity.slice(0, 5)} />
        </section>
      </div>
      {dateOpen && (
        <Modal title="Periodo del dashboard" onClose={() => setDateOpen(false)}>
          <p className="muted">
            Selecciona el periodo de los indicadores de demostración.
          </p>
          <div className="period-options">
            {[7, 30, 90].map((value) => (
              <Button
                variant={days === value ? "primary" : "outline-primary"}
                key={value}
                onClick={() => {
                  setDays(value);
                  setDateOpen(false);
                }}
              >
                Últimos {value} días
              </Button>
            ))}
          </div>
          <p className="field-help mt-3">
            La serie histórica de ejemplo se escala proporcionalmente al
            periodo.
          </p>
        </Modal>
      )}
    </>
  );
}

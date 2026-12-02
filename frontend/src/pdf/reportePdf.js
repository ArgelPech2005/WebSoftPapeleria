import { crearPdf, agregarTabla, guardarPdf, dinero, fechaCorta } from "./base";

const sumar = (lista, campo) =>
  Number(lista.reduce((suma, registro) => suma + registro[campo], 0).toFixed(2));

export async function descargarReportePdf({ desde, hasta, ventas, gastos, bajoStock }) {
  const totalVendido = sumar(ventas, "total");
  const totalGastado = sumar(gastos, "monto");
  const balance = Number((totalVendido - totalGastado).toFixed(2));
  const hoy = new Date().toLocaleDateString("en-CA");

  const pdf = await crearPdf({
    titulo: "Reporte de ventas, gastos y bajo stock",
    subtitulo: [`Periodo: del ${fechaCorta(desde)} al ${fechaCorta(hasta)}`],
  });

  agregarTabla(pdf, {
    titulo: `Ventas (${ventas.length})`,
    columnas: ["Código", "Productos vendidos", "Total", "Fecha"],
    filas: ventas.map((v) => [v.codigo, v.productos, dinero(v.total), fechaCorta(v.fecha)]),
    anchos: [120, undefined, 70, 70],
    vacio: "No hubo ventas en este periodo.",
  });

  agregarTabla(pdf, {
    titulo: `Gastos (${gastos.length})`,
    columnas: ["En qué se gastó", "Fecha", "Monto"],
    filas: gastos.map((g) => [g.concepto, fechaCorta(g.fecha), dinero(g.monto)]),
    anchos: [undefined, 70, 80],
    vacio: "No hubo gastos en este periodo.",
  });

  agregarTabla(pdf, {
    titulo: "Resumen del periodo",
    columnas: ["Concepto", "Monto"],
    filas: [
      ["Total vendido", dinero(totalVendido)],
      ["Total gastado", dinero(totalGastado)],
      ["Balance del periodo", dinero(balance)],
    ],
    anchos: [undefined, 100],
    negritaUltima: true,
  });

  agregarTabla(pdf, {
    titulo: `Productos con bajo stock (${bajoStock.length}) - existencias al ${fechaCorta(hoy)}`,
    columnas: ["Código", "Producto", "Existencia", "Mínimo", "Situación"],
    filas: bajoStock.map((p) => [
      p.codigo,
      p.nombre,
      p.existencia,
      p.minimo,
      p.existencia === 0 ? "Agotado" : "Stock bajo",
    ]),
    anchos: [100, undefined, 65, 55, 70],
    vacio: "No hay productos con bajo stock.",
    alerta: true,
  });

  guardarPdf(pdf, `reporte_${desde}_a_${hasta}.pdf`);
}
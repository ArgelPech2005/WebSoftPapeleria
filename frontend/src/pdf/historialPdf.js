import { crearPdf, agregarTabla, guardarPdf, fechaCorta, fechaHoraCorta } from "./base";

export async function descargarHistorialPdf({ movimientos, total, filtros, nombreDe }) {
  const periodo =
    filtros.desde || filtros.hasta
      ? `Periodo: del ${filtros.desde ? fechaCorta(filtros.desde) : "inicio"} al ${
          filtros.hasta ? fechaCorta(filtros.hasta) : "día de hoy"
        }`
      : "Periodo: todos los registros";

  const incluidos =
    movimientos.length < total
      ? `Movimientos incluidos: ${movimientos.length} de ${total} (los más recientes)`
      : `Movimientos incluidos: ${movimientos.length}`;

  const pdf = await crearPdf({
    titulo: "Historial de cambios",
    horizontal: true,
    subtitulo: [
      `Usuario: ${filtros.usuario}   |   Acción: ${filtros.accion}   |   Tabla: ${filtros.tabla}`,
      periodo,
      incluidos,
    ],
  });

  agregarTabla(pdf, {
    titulo: "Movimientos",
    columnas: [
      "Fecha y hora",
      "Usuario",
      "Acción",
      "Tabla",
      "ID reg.",
      "Datos anteriores",
      "Datos nuevos",
      "IP",
    ],
    filas: movimientos.map((m) => [
      fechaHoraCorta(m.fechaHora),
      String(nombreDe(m.idUsuario)),
      m.accion,
      m.tabla,
      m.idRegistro,
      m.datosAnteriores.join("\n") || "-",
      m.datosNuevos.join("\n") || "-",
      m.ip,
    ]),
    anchos: [75, 70, 55, 65, 40, 170, 190, 65],
    vacio: "No hay movimientos con estos filtros.",
  });

  guardarPdf(pdf, `historial_cambios_${new Date().toLocaleDateString("en-CA")}.pdf`);
}
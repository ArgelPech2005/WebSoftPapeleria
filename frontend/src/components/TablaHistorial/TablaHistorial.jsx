import Etiqueta from "../Etiqueta";
import "./TablaHistorial.css";

function Datos({ lineas }) {
  if (!lineas.length) return "—";
  return lineas.map((linea) => <div key={linea}>{linea}</div>);
}

export default function TablaHistorial({ movimientos }) {
  return (
    <table className="tabla tabla-historial">
      <thead>
        <tr>
          <th className="columna-id">ID</th>
          <th>FECHA Y HORA</th>
          <th>USUARIO</th>
          <th>ACCIÓN</th>
          <th>TABLA</th>
          <th>ID REG.</th>
          <th>DATOS ANTERIORES</th>
          <th>DATOS NUEVOS</th>
          <th>IP</th>
        </tr>
      </thead>
      <tbody>
        {movimientos.map((movimiento) => (
          <tr key={movimiento.id}>
            <td className="columna-id">{movimiento.id}</td>
            <td className="tabla-historial__fecha">{movimiento.fechaHora}</td>
            <td>{movimiento.usuario}</td>
            <td>
              <Etiqueta
                texto={movimiento.accion}
                variante={movimiento.accion === "Insertó" ? "verde" : "azul"}
              />
            </td>
            <td>{movimiento.tabla}</td>
            <td>{movimiento.idRegistro}</td>
            <td className="tabla-historial__datos">
              <Datos lineas={movimiento.datosAnteriores} />
            </td>
            <td className="tabla-historial__datos">
              <Datos lineas={movimiento.datosNuevos} />
            </td>
            <td>{movimiento.ip}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
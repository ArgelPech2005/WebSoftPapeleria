import Etiqueta from "../Etiqueta";
import "./TablaEntradaGastos.css";

export default function TablaEntradaGastos({ registros }) {
  return (
    <table className="tabla tabla-entradas-gastos">
      <thead>
        <tr>
          <th>CÓDIGO</th>
          <th>FECHA Y HORA</th>
          <th>TIPO</th>
          <th>CONCEPTO</th>
          <th>IMPORTE</th>
          <th>REGISTRÓ</th>
          <th>ESTADO</th>
        </tr>
      </thead>
      <tbody>
        {registros.map((registro) => {
          const anulado = registro.estado === "Anulado";

          return (
            <tr
              key={registro.codigo}
              className={anulado ? "tabla-entradas-gastos__fila--anulada" : ""}
            >
              <td>{registro.codigo}</td>
              <td>{registro.fechaHora}</td>
              <td>{registro.tipo}</td>
              <td>{registro.concepto}</td>
              <td className="tabla-entradas-gastos__importe">$ {registro.importe}</td>
              <td>{registro.registro}</td>
              <td>
                <Etiqueta
                  texto={registro.estado}
                  variante={anulado ? "gris" : "verde"}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
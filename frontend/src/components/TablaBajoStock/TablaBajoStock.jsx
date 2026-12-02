import "./TablaBajoStock.css";

export default function TablaBajoStock({ productos }) {
  return (
    <table className="tabla tabla-bajo-stock">
      <thead>
        <tr>
          <th className="columna-id">ID</th>
          <th>CÓDIGO</th>
          <th>PRODUCTO</th>
          <th>EXISTENCIA</th>
          <th>MÍNIMO</th>
        </tr>
      </thead>
      <tbody>
        {productos.map((producto) => (
          <tr key={producto.id} className="tabla-bajo-stock__fila--bajo">
            <td className="columna-id">{producto.id}</td>
            <td>{producto.codigo}</td>
            <td>{producto.nombre}</td>
            <td>
              {producto.existencia}
              <span className="tabla-bajo-stock__alerta">
                {producto.existencia === 0 ? "Agotado" : "Stock bajo"}
              </span>
            </td>
            <td>{producto.minimo}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
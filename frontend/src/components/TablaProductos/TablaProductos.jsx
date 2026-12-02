import BotonAccion from "../BotonAccion";
import "./TablaProductos.css";

export default function TablaProductos({ productos, onEditar, onDesactivar, onReactivar }) {
  return (
    <table className="tabla tabla-productos">
      <thead>
        <tr>
          <th className="columna-id">ID</th>
          <th>CÓDIGO</th>
          <th>PRODUCTO</th>
          <th>CATEGORÍA</th>
          <th>PRECIO $</th>
          <th>CANTIDAD</th>
          <th>ACCIONES</th>
        </tr>
      </thead>
      <tbody>
        {productos.map((producto) => {
          const inactivo = !producto.activo;
          // Un producto desactivado no se marca como stock bajo
          const stockBajo = !inactivo && producto.cantidad <= producto.cantidadMinima;
          const clase = inactivo
            ? "tabla-productos__fila--inactivo"
            : stockBajo
            ? "tabla-productos__fila--bajo"
            : "";

          return (
            <tr key={producto.id} className={clase}>
              <td className="columna-id">{producto.id}</td>
              <td>{producto.codigo}</td>
              <td>
                {producto.nombre}
                {inactivo && <span className="tabla-productos__estado">Inactivo</span>}
              </td>
              <td>{producto.categoria}</td>
              <td>{producto.precio}</td>
              <td>
                {producto.cantidad}
                {stockBajo && (
                  <span className="tabla-productos__alerta">Stock bajo</span>
                )}
              </td>
              <td>
                <div className="tabla-productos__acciones">
                  <BotonAccion
                    texto="Editar"
                    variante="verde"
                    onClick={() => onEditar(producto.id)}
                  />
                  {inactivo ? (
                    <BotonAccion
                      texto="Reactivar"
                      variante="azul"
                      onClick={() => onReactivar(producto.id)}
                    />
                  ) : (
                    <BotonAccion
                      texto="Desactivar"
                      variante="naranja"
                      onClick={() => onDesactivar(producto.id)}
                    />
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
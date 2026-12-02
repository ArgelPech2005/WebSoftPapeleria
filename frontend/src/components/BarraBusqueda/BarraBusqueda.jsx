import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import BotonAccion from "../BotonAccion";
import "./BarraBusqueda.css";

export default function BarraBusqueda({
  valor,
  placeholder = "Buscar por nombre o código",
  onCambiar,
  onAgregar,
  onBuscar,
  sugerencias = [],
  onElegir = () => {},
  children,
}) {
  const accionEnter = onBuscar || onAgregar;
  const [abierto, setAbierto] = useState(false);
  const [indice, setIndice] = useState(-1);

  const hayLista = abierto && sugerencias.length > 0;
  // Si llega una lista más corta que el índice marcado, no se selecciona nada
  const indiceValido = indice < sugerencias.length ? indice : -1;

  const elegir = (sugerencia) => {
    setIndice(-1);
    onElegir(sugerencia);
  };

  const teclado = (e) => {
    if (hayLista && e.key === "ArrowDown") {
      e.preventDefault();
      setIndice((indiceValido + 1) % sugerencias.length);
      return;
    }
    if (hayLista && e.key === "ArrowUp") {
      e.preventDefault();
      setIndice(indiceValido <= 0 ? sugerencias.length - 1 : indiceValido - 1);
      return;
    }
    if (e.key === "Escape") {
      setAbierto(false);
      return;
    }
    if (e.key === "Enter") {
      if (hayLista && indiceValido >= 0) {
        e.preventDefault();
        elegir(sugerencias[indiceValido]);
        return;
      }
      if (accionEnter) {
        e.preventDefault();
        accionEnter();
      }
    }
  };

  return (
    <div className="barra-busqueda">
      <div className="barra-busqueda__envoltura">
        <label className="barra-busqueda__campo">
          <span className="barra-busqueda__etiqueta">
            <FaSearch /> Producto:
          </span>
          <input
            className="barra-busqueda__input"
            type="text"
            placeholder={placeholder}
            maxLength={100}
            autoComplete="off"
            value={valor}
            onChange={(e) => {
              onCambiar(e.target.value);
              setAbierto(true);
              setIndice(-1);
            }}
            onFocus={() => setAbierto(true)}
            onBlur={() => setAbierto(false)}
            onKeyDown={teclado}
          />
        </label>

        {hayLista && (
          <ul className="barra-busqueda__sugerencias" role="listbox">
            {sugerencias.map((sugerencia, posicion) => (
              <li
                key={sugerencia.id}
                role="option"
                aria-selected={posicion === indiceValido}
                className={
                  "barra-busqueda__sugerencia" +
                  (posicion === indiceValido ? " barra-busqueda__sugerencia--activa" : "")
                }
                // mousedown (y no click) para elegir antes de que el input pierda el foco
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(sugerencia);
                }}
              >
                <span>
                  {sugerencia.nombre}
                  <small> · {sugerencia.codigo}</small>
                </span>
                <span className="barra-busqueda__detalle">
                  $ {sugerencia.precio}
                  <small>
                    {sugerencia.stock === 0 ? " · Agotado" : ` · Stock: ${sugerencia.stock}`}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {children}
      {onAgregar && (
        <BotonAccion texto="Agregar" variante="turquesa" onClick={onAgregar} />
      )}
      {onBuscar && (
        <BotonAccion texto="Buscar" variante="azul" onClick={onBuscar} />
      )}
    </div>
  );
}
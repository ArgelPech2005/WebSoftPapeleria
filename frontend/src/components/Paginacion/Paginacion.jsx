import BotonAccion from "../BotonAccion";
import "./Paginacion.css";

export default function Paginacion({ pagina, totalPaginas, onCambiar }) {
  return (
    <nav className="paginacion" aria-label="Paginación">
      <BotonAccion
        texto="Anterior"
        variante="azul"
        disabled={pagina <= 1}
        onClick={() => onCambiar(pagina - 1)}
      />
      <span className="paginacion__texto" aria-live="polite">
        Página {pagina} de {totalPaginas}
      </span>
      <BotonAccion
        texto="Siguiente"
        variante="azul"
        disabled={pagina >= totalPaginas}
        onClick={() => onCambiar(pagina + 1)}
      />
    </nav>
  );
}

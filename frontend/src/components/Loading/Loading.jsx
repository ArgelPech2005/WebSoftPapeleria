import "./Loading.css";

export default function Loading({ mensaje = "Cargando..." }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="loading__spinner" />
      {mensaje && <p className="loading__mensaje">{mensaje}</p>}
    </div>
  );
}
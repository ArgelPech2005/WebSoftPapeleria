import { useState } from "react";
import BotonAccion from "../BotonAccion";
import "./FormularioCategoria.css";

const NOMBRE_VALIDO = /^(?=.*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#()/-]+$/;
const MAX_NOMBRE = 50;

export default function FormularioCategoria({
  onGuardar = () => {},
  onCancelar = () => {},
}) {
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");

const enviar = async (e) => {
    e.preventDefault();

    const texto = nombre.trim().replace(/\s+/g, " ");

    if (!texto) {
      setError("El nombre de la categoría es obligatorio.");
      return;
    }
    if (texto.length < 3 || texto.length > MAX_NOMBRE) {
      setError("El nombre debe tener de 3 a 50 caracteres.");
      return;
    }
    if (!NOMBRE_VALIDO.test(texto)) {
      setError("Usa letras o números; solo se permiten . , # ( ) / -");
      return;
    }

    const mensaje = await onGuardar(texto);
    if (mensaje) setError(mensaje);
  };

  return (
    <form className="formulario-categoria" onSubmit={enviar}>
      <label className="formulario-categoria__campo">
        Nombre de la categoría
        <input
          placeholder="Ej. Escritura"
          maxLength={MAX_NOMBRE}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
      </label>

      {error && <p className="formulario-categoria__error">{error}</p>}

      <div className="formulario-categoria__botones">
        <BotonAccion texto="Cancelar" variante="naranja" onClick={onCancelar} />
        <button type="submit" className="boton-accion boton-accion--verde">
          Guardar
        </button>
      </div>
    </form>
  );
}
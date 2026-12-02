import { Link } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import { MODULOS, puede } from "../../permisos";
import logo from "../../assets/logo-jaya.png";
import "./Inicio.css";

export default function Inicio({ usuario }) {
  return (
    <>
      <EncabezadoPagina titulo={`Bienvenido, ${usuario.nombre}`} />
      <div className="inicio">
        <img src={logo} alt="Papelería Jaya" className="inicio__logo" />
        <div className="inicio__menu">
          {MODULOS.map((modulo) => {
            const Icono = modulo.icono;

            if (!puede(usuario, modulo)) {
              return (
                <button
                  key={modulo.ruta}
                  type="button"
                  className="inicio__tarjeta"
                  disabled
                >
                  <FaLock className="inicio__icono" />
                  {modulo.texto}
                  <small>Sin permisos</small>
                </button>
              );
            }

            return (
              <Link key={modulo.ruta} to={modulo.ruta} className="inicio__tarjeta">
                <Icono className="inicio__icono" />
                {modulo.texto}
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
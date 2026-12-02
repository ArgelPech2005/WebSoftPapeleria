import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FaBoxOpen, FaShoppingCart, FaFileInvoiceDollar, FaBook, FaUsers, FaUser, FaSignOutAlt,FaHome,FaLock } from "react-icons/fa";
import {MODULOS, puede} from "../../permisos";
import { obtenerUsuario } from "../../api/auth";
import "./MenuLateral.css";


export default function MenuLateral({ usuario, onCerrarSesion = () => {} }) {
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false);
  const sesion = obtenerUsuario(); 
  return (
    <aside className="menu-lateral">
     <h2 className="menu-lateral__titulo">PAPELERÍA JAYA</h2>
      {[{ texto:"INICIO", ruta: "/inicio",icono:FaHome}, ...MODULOS].map((opcion) => {
        const Icono = opcion.icono;
        const permitido = opcion.ruta === "/inicio" || puede(sesion, opcion);

        if (!permitido){
          return (
            <span
              key={opcion.ruta}
              className="menu-lateral__item menu-lateral__item--bloqueado"
              aria-disabled="true"
              title="No tienes permiso"
            >
              <FaLock /> {opcion.texto}
            </span>
          );
        }
        return (
          <NavLink
            key={opcion.ruta}
            to={opcion.ruta}
            className={({ isActive}) =>
              isActive
                ? "menu-lateral__item menu-lateral__item--activo"
                : "menu-lateral__item"
          }
        >
          <Icono /> {opcion.texto}
        </NavLink>
        );
      })}
      

      <div className="menu-lateral__usuario-contenedor">
        {menuUsuarioAbierto && (
          <button
            type="button"
            className="menu-lateral__cerrar"
            onClick={onCerrarSesion}
          >
            <FaSignOutAlt /> CERRAR SESIÓN
          </button>
        )}
        <button
          type="button"
          className="menu-lateral__usuario"
          aria-expanded={menuUsuarioAbierto}
          onClick={() => setMenuUsuarioAbierto(!menuUsuarioAbierto)}
        >
          <FaUser /> {usuario}
        </button>
      </div>
    </aside>
  );
}
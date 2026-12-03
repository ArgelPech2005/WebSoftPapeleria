import { useNavigate } from "react-router-dom";
import PanelMarca from "../../components/PanelMarca";
import FormularioLogin from "../../components/FormularioLogin";
import logo from "../../assets/logo-jaya.png";
import "./Login.css";
import { iniciarSesion } from "../../api/auth";
import { useState } from "react";

const MODULOS = ["Ventas", "Inventario", "Reportes", "Usuarios"];


export default function Login() {
    
    const navigate = useNavigate();
    const [copiado, setCopiado] = useState(false);

    const ingresar = async (datos) => {
      try {
        await iniciarSesion(datos);
        navigate("/inicio");
      } catch (error) {
        return error.message; // el formulario lo muestra
      }
    };

    const copiarCorreo = async () => {
      try {
        await navigator.clipboard.writeText("s27945481@gmail.com");
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      } catch {
        // si el navegador lo bloquea, no pasa nada
      }
    };

  return (
    <div className="login">
      <div className="login__tarjeta">
        <PanelMarca
          logo={logo}
          titulo="SISTEMA DE PUNTO DE VENTA"
          modulos={MODULOS}
        />
        <section className="login__formulario">
          <h1 className="login__titulo">Iniciar sesión</h1>
          <p className="login__subtitulo">
            Ingresa tu teléfono y contraseña para continuar
          </p>
          <FormularioLogin onIngresar={ingresar} />
          <p className="login__ayuda">
            ¿Problemas para entrar?{" "}
            <button type="button" className="login__ayuda-btn" onClick={copiarCorreo}>
              {copiado ? "¡Correo copiado!" : "Contacta al administrador"}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
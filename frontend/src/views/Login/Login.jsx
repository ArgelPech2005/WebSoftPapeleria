import { useNavigate } from "react-router-dom";
import PanelMarca from "../../components/PanelMarca";
import FormularioLogin from "../../components/FormularioLogin";
import logo from "../../assets/logo-jaya.png";
import "./Login.css";
import { iniciarSesion } from "../../api/auth";

const MODULOS = ["Ventas", "Inventario", "Reportes", "Usuarios"];


export default function Login() {
    
    const navigate = useNavigate();

    const ingresar = async (datos) => {
      try {
        await iniciarSesion(datos);
        navigate("/inicio");
      } catch (error) {
        return error.message; // el formulario lo muestra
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
            ¿Problemas para entrar? <strong>Contacta al administrador</strong>
          </p>
        </section>
      </div>
    </div>
  );
}
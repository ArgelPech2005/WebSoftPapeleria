import { useState,useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import MenuLateral from "./components/MenuLateral";
import GestionUsuarios from "./views/GestionUsuarios/GestionUsuarios";
import ReporteVentas from "./views/ReporteVentas/ReporteVentas";
import RegistroVentas from "./views/RegistroVentas/RegistroVentas";
import GestionProductos from "./views/GestionProductos/GestionProductos";
import EntradaGastos from "./views/EntradaGastos/EntradaGastos";
import Login from "./views/Login/Login";
import Inicio from "./views/Inicio/Inicio";
import { MODULOS,puede } from "./permisos";
import "./App.css";
import {obtenerUsuario, cerrarSesion,refrescarUsuario} from "./api/auth"


function RutaProtegida({usuario,ruta,children}){
  const modulo = MODULOS.find((m) => m.ruta === ruta);
  return puede(usuario,modulo) ? children : <Navigate to="/inicio" replace />
}

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [usuarioEstado, setUsuario] = useState(obtenerUsuario());

  // refresca el usuario al cambiar de pantalla
  useEffect(() => {
    if (pathname === "/login" || !localStorage.getItem("token")) return;
    refrescarUsuario().then(setUsuario).catch(() => {});
  }, [pathname]);

  // refresca cuando cliente.js detecta que el usuario cambió
  useEffect(() => {
    const alCambiar = () => setUsuario(obtenerUsuario());
    window.addEventListener("usuario-actualizado", alCambiar);
    return () => window.removeEventListener("usuario-actualizado", alCambiar);
  }, []);

  if (pathname === "/login") return <Login />;

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  const usuario = usuarioEstado ?? obtenerUsuario();

  const salir = async () => {
    try {
      await cerrarSesion();
    } finally {
      setUsuario(null);
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="app">
      <MenuLateral
        usuario={usuario?.nombre ?? "User"}
        nombreNegocio="PAPELERÍA JAYA"
        onCerrarSesion={salir}
      />
      <main className="app__contenido">
        <Routes>
          <Route path="/inicio" element={<Inicio usuario={usuario} />} />
          <Route path="/usuarios" element={<RutaProtegida usuario={usuario} ruta="/usuarios"><GestionUsuarios /></RutaProtegida>} />
          <Route path="/reportes" element={<RutaProtegida usuario={usuario} ruta="/reportes"><ReporteVentas /></RutaProtegida>} />
          <Route path="/ventas" element={<RutaProtegida usuario={usuario} ruta="/ventas"><RegistroVentas /></RutaProtegida>} />
          <Route path="/entradas-gastos" element={<RutaProtegida usuario={usuario} ruta="/entradas-gastos"><EntradaGastos /></RutaProtegida>} />
          <Route path="/productos" element={<RutaProtegida usuario={usuario} ruta="/productos"><GestionProductos /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </main>
    </div>
  );
}
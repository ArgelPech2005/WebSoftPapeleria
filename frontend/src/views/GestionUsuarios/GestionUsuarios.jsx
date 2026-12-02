import { useState, useEffect } from "react";
import EncabezadoPagina from "../../components/EncabezadoPagina";
import BotonAccion from "../../components/BotonAccion";
import Pestanas from "../../components/Pestanas";
import TablaUsuarios from "../../components/TablaUsuarios";
import Modal from "../../components/Modal";
import FormularioUsuario from "../../components/FormularioUsuario";
import HistorialCambios from "../../components/HistorialCambios";
import Aviso from "../../components/Aviso";
import Loading from "../../components/Loading";
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
} from "../../api/usuarios";

const PESTANAS = ["Lista de usuarios", "Historial de cambios"];

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [pestana, setPestana] = useState(PESTANAS[0]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const reemplazar = (actualizado) =>
    setUsuarios((lista) => lista.map((u) => (u.id === actualizado.id ? actualizado : u)));

  const cambiarEstado = async (id) => {
    const usuario = usuarios.find((u) => u.id === id);
    const nuevoEstado = usuario.estado === "Activo" ? "Inactivo" : "Activo";
    try {
      reemplazar(await cambiarEstadoUsuario(id, nuevoEstado));
      setError("");
    } catch (e) {
      setError(e.message); // por ejemplo, el 409 de desactivarse a sí mismo
    }
  };

  const abrirAgregar = () => {
    setUsuarioEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (id) => {
    setUsuarioEditando(usuarios.find((usuario) => usuario.id === id));
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setUsuarioEditando(null);
  };

  const guardarUsuario = async (datos) => {
    try {
      if (usuarioEditando) {
        reemplazar(await actualizarUsuario(usuarioEditando.id, datos));
      } else {
        const nuevo = await crearUsuario(datos);
        setUsuarios((lista) => [...lista, nuevo]);
      }
      cerrarModal();
    } catch (e) {
      return e.message; // el formulario lo muestra
    }
  };

  return (
    <>
      <EncabezadoPagina titulo="Usuarios" />
      <Pestanas opciones={PESTANAS} activa={pestana} onCambiar={setPestana} />
      <Aviso mensaje={error} onCerrar={() => setError("")} />

      {pestana === PESTANAS[0] && (
        <>
          <BotonAccion
            texto="Agregar usuario"
            variante="azul"
            activo={modalAbierto && !usuarioEditando}
            onClick={abrirAgregar}
          />
          {cargando ? (
            <Loading mensaje="Cargando usuarios..." />
          ) : (
            <TablaUsuarios
              usuarios={usuarios}
              onEditar={abrirEditar}
              onCambiarEstado={cambiarEstado}
            />
          )}
        </>
      )}

      {pestana === PESTANAS[1] && <HistorialCambios />}

      {modalAbierto && (
        <Modal
          titulo={usuarioEditando ? "Editar usuario" : "Agregar usuario"}
          onCerrar={cerrarModal}
        >
          <FormularioUsuario
            usuario={usuarioEditando}
            onGuardar={guardarUsuario}
            onCancelar={cerrarModal}
          />
        </Modal>
      )}
    </>
  );
}
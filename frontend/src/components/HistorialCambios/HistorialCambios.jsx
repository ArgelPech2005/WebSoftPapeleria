import { useState, useEffect } from "react";
import BarraFiltros from "../BarraFiltros";
import FiltroSelect from "../FiltroSelect";
import TablaHistorial from "../TablaHistorial";
import DatoResumen from "../DatoResumen";
import Aviso from "../Aviso";
import Loading from "../Loading";
import Paginacion from "../Paginacion";
import { listarUsuarios } from "../../api/usuarios";
import { listarHistorial, MOVIMIENTOS_POR_PAGINA } from "../../api/historial";

const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const FECHA_MINIMA = "2000-01-01";

// texto que ve el usuario -> valor que entiende el backend
const ACCIONES = { Todas: null, Insertó: "insertar", Actualizó: "actualizar" };
const TABLAS = {
  Todas: null,
  Productos: "tbl_producto",
  Ventas: "tbl_venta",
  Usuarios: "tbl_usuarios",
  Gastos: "tbl_gasto",
};

export default function HistorialCambios() {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [usuario, setUsuario] = useState("Todos");
  const [accion, setAccion] = useState("Todas");
  const [tabla, setTabla] = useState("Todas");
  const [usuarios, setUsuarios] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [filtrosActivos, setFiltrosActivos] = useState({});
  const [aviso, setAviso] = useState({ mensaje: "", tipo: "error" });

  const fechaMaxima = new Date().toLocaleDateString("en-CA");
  const totalPaginas = Math.max(1, Math.ceil(total / MOVIMIENTOS_POR_PAGINA));

  const consultar = async (filtros = {}, numeroPagina = 1) => {
    setCargando(true);
    try {
      const resultado = await listarHistorial({
        ...filtros,
        offset: (numeroPagina - 1) * MOVIMIENTOS_POR_PAGINA,
      });
      setMovimientos(resultado.items);
      setTotal(resultado.total);
      setFiltrosActivos(filtros);
      setPagina(numeroPagina);
    } catch (e) {
      setAviso({ mensaje: e.message, tipo: "error" });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    listarUsuarios().then(setUsuarios).catch(() => {});
    consultar();
  }, []);

  const nombreDe = (id) => usuarios.find((u) => u.id === id)?.nombre ?? id ?? "—";

  const filtrar = () => {
    const fechas = [fechaInicio, fechaFin].filter(Boolean);

    if (fechas.some((fecha) => !FECHA_VALIDA.test(fecha))) {
      setAviso({ mensaje: "Las fechas deben tener año de 4 dígitos", tipo: "error" });
      return;
    }
    if (fechas.some((fecha) => fecha < FECHA_MINIMA)) {
      setAviso({ mensaje: "Las fechas deben ser a partir del 01/01/2000", tipo: "error" });
      return;
    }
    if (fechas.some((fecha) => fecha > fechaMaxima)) {
      setAviso({ mensaje: "Las fechas no pueden ser futuras", tipo: "error" });
      return;
    }
    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
      setAviso({
        mensaje: "La fecha de inicio no puede ser mayor a la fecha fin",
        tipo: "error",
      });
      return;
    }

    setAviso({ mensaje: "", tipo: "error" });
    consultar(
      {
        tabla: TABLAS[tabla],
        accion: ACCIONES[accion],
        id_usuario: usuarios.find((u) => u.nombre === usuario)?.id,
        desde: fechaInicio,
        hasta: fechaFin,
      },
      1
    );
  };

  return (
    <>
      <Aviso
        mensaje={aviso.mensaje}
        tipo={aviso.tipo}
        onCerrar={() => setAviso({ mensaje: "", tipo: "error" })}
      />
      <BarraFiltros
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        fechaMinima={FECHA_MINIMA}
        fechaMaxima={fechaMaxima}
        textoGenerar="Filtrar"
        onCambiarInicio={setFechaInicio}
        onCambiarFin={setFechaFin}
        onGenerar={filtrar}
      >
        <FiltroSelect
          etiqueta="Usuario"
          valor={usuario}
          opciones={["Todos", ...usuarios.map((u) => u.nombre)]}
          onCambiar={setUsuario}
        />
        <FiltroSelect
          etiqueta="Acción"
          valor={accion}
          opciones={Object.keys(ACCIONES)}
          onCambiar={setAccion}
        />
        <FiltroSelect
          etiqueta="Tabla"
          valor={tabla}
          opciones={Object.keys(TABLAS)}
          onCambiar={setTabla}
        />
      </BarraFiltros>

      {cargando ? (
        <Loading mensaje="Cargando historial..." />
      ) : (
        <TablaHistorial
          movimientos={movimientos.map((m) => ({ ...m, usuario: nombreDe(m.idUsuario) }))}
        />
      )}

      {!cargando && total > 0 && (
        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          onCambiar={(numero) => consultar(filtrosActivos, numero)}
        />
      )}

      <DatoResumen etiqueta="Total de movimientos" valor={total} />
    </>
  );
}
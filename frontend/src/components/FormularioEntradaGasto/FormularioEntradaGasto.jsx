import { useState } from "react";
import BotonAccion from "../BotonAccion";
import BarraBusqueda from "../BarraBusqueda";
import TablaCompra from "../TablaCompra";
import CampoImporte from "../CampoImporte";
import TotalVenta from "../TotalVenta";
import "./FormularioEntradaGasto.css";

const COMPRA = "Compra de mercancía";
const GASTO = "Gasto general";
const FECHA_HORA_VALIDA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const FECHA_HORA_MINIMA = "2000-01-01T00:00";
const CONCEPTO_VALIDO = /^(?=.*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,#()/-]+$/;
const ENTERO_VALIDO = /^[1-9]\d*$/;
const IMPORTE_VALIDO = /^(0|[1-9]\d*)(\.\d{1,2})?$/;
const MAX_CANTIDAD = 999999;
const MAX_IMPORTE = 99999999.99;
const MAX_CONCEPTO = 200;
const BUSQUEDA_VALIDA = /^[^\p{C}]+$/u;
const MAX_BUSQUEDA = 100;

const ahora = () => new Date().toLocaleString("sv-SE").slice(0, 16).replace(" ", "T");

const armarConcepto = (nombres) => {
  const completo = nombres.join(", ");
  if (completo.length <= MAX_CONCEPTO) return completo;

  for (let visibles = nombres.length - 1; visibles >= 1; visibles--) {
    const texto = `${nombres.slice(0, visibles).join(", ")} y ${nombres.length - visibles} más`;
    if (texto.length <= MAX_CONCEPTO) return texto;
  }
  return completo.slice(0, MAX_CONCEPTO);
};

export default function FormularioEntradaGasto({
  registro,
  productosDisponibles = [],
  onGuardar = () => {},
  onCancelar = () => {},
}) {
  const [fechaHora, setFechaHora] = useState(
    registro ? registro.fechaHora.replace(" ", "T") : ahora()
  );
  const [tipo, setTipo] = useState(registro ? registro.tipo : COMPRA);
  const [busqueda, setBusqueda] = useState("");
  const [productosCompra, setProductosCompra] = useState(
    registro?.productos
      ? registro.productos.map((item) => ({
          ...productosDisponibles.find((producto) => producto.id === item.id),
          cantidad: String(item.cantidad),
          costo: String(item.costo),
          precioNuevo: String(item.precioNuevo),
        }))
      : []
  );
  const [concepto, setConcepto] = useState(registro ? registro.concepto : "");
  const [importe, setImporte] = useState(registro ? String(registro.importe) : "");
  const [error, setError] = useState("");

  const esCompra = tipo === COMPRA;
  const conceptoCompra = armarConcepto(productosCompra.map((producto) => producto.nombre));
  const totalCompra = Number(
    productosCompra
      .reduce((suma, producto) => suma + Number(producto.cantidad) * Number(producto.costo), 0)
      .toFixed(2)
  );

  const cambiarTipo = (nuevoTipo) => {
    setTipo(nuevoTipo);
    setError("");
  };

  const agregarProducto = () => {
    const texto = busqueda.trim().replace(/\s+/g, " ").toLowerCase();

    if (!texto) {
      setError("Escribe el nombre del producto.");
      return;
    }
    if (texto.length > MAX_BUSQUEDA || !BUSQUEDA_VALIDA.test(texto)) {
      setError("La búsqueda no puede tener más de 100 caracteres ni caracteres de control.");
      return;
    }

    const producto = productosDisponibles.find((p) =>
      p.nombre.toLowerCase().includes(texto)
    );
    if (!producto) {
      setError("Producto no encontrado.");
      return;
    }

    if (productosCompra.some((p) => p.id === producto.id)) {
      setError("El producto ya está en la lista.");
      return;
    }

    setProductosCompra([
      ...productosCompra,
      {
        id: producto.id,
        nombre: producto.nombre,
        stock: producto.stock,
        precioActual: producto.precioActual,
        cantidad: "1",
        costo: "",
        precioNuevo: String(producto.precioActual),
      },
    ]);
    setBusqueda("");
    setError("");
  };

  const cambiarProducto = (id, campo, valor) => {
    setProductosCompra(
      productosCompra.map((producto) =>
        producto.id === id ? { ...producto, [campo]: valor } : producto
      )
    );
  };

  const quitarProducto = (id) => {
    setProductosCompra(productosCompra.filter((producto) => producto.id !== id));
  };

  const enviar = async (e) => {
    e.preventDefault();

    if (!FECHA_HORA_VALIDA.test(fechaHora)) {
      setError("Elige una fecha y hora válidas.");
      return;
    }
    if (fechaHora < FECHA_HORA_MINIMA) {
      setError("La fecha debe ser a partir del 01/01/2000.");
      return;
    }
    if (fechaHora > ahora()) {
      setError("La fecha y hora no pueden ser futuras.");
      return;
    }

    if (esCompra) {
      if (productosCompra.length === 0) {
        setError("Agrega al menos un producto.");
        return;
      }

      for (const producto of productosCompra) {
        if (
          !ENTERO_VALIDO.test(producto.cantidad) ||
          Number(producto.cantidad) > MAX_CANTIDAD
        ) {
          setError(`${producto.nombre}: la cantidad debe ser un entero entre 1 y 999999.`);
          return;
        }
        if (
          !IMPORTE_VALIDO.test(producto.costo) ||
          Number(producto.costo) <= 0 ||
          Number(producto.costo) > MAX_IMPORTE
        ) {
          setError(`${producto.nombre}: el precio mayoreo debe ser mayor a 0 y tener máximo 2 decimales.`);
          return;
        }
        if (
          !IMPORTE_VALIDO.test(producto.precioNuevo) ||
          Number(producto.precioNuevo) <= 0 ||
          Number(producto.precioNuevo) > MAX_IMPORTE
        ) {
          setError(`${producto.nombre}: el precio nuevo debe ser mayor a 0 y tener máximo 2 decimales.`);
          return;
        }
      }

      if (totalCompra > MAX_IMPORTE) {
        setError("El importe total no puede ser mayor a 99999999.99.");
        return;
      }

      try {
        await onGuardar({
          fechaHora,
          tipo,
          concepto: conceptoCompra,
          importe: totalCompra,
          productos: productosCompra.map((producto) => ({
            id: producto.id,
            cantidad: Number(producto.cantidad),
            costo: Number(producto.costo),
            precioNuevo: Number(producto.precioNuevo),
          })),
        });
      } catch (err) {
        setError(err.message);
      }
      return;
    }

    const conceptoGasto = concepto.trim().replace(/\s+/g, " ");

    if (!conceptoGasto) {
      setError("El concepto es obligatorio.");
      return;
    }
    if (
      conceptoGasto.length < 3 ||
      conceptoGasto.length > MAX_CONCEPTO ||
      !CONCEPTO_VALIDO.test(conceptoGasto)
    ) {
      setError("El concepto debe tener de 3 a 200 caracteres, con letras o números y solo . , # ( ) / -");
      return;
    }
    if (!IMPORTE_VALIDO.test(importe) || Number(importe) <= 0) {
      setError("El importe debe ser mayor a 0 y tener máximo 2 decimales.");
      return;
    }
    if (Number(importe) > MAX_IMPORTE) {
      setError("El importe no puede ser mayor a 99999999.99.");
      return;
    }

    try {
      await onGuardar({
        fechaHora,
        tipo,
        concepto: conceptoGasto,
        importe: Number(importe),
        productos: [],
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="formulario-entrada-gasto" onSubmit={enviar}>
      <div className="formulario-entrada-gasto__datos">
        <label className="formulario-entrada-gasto__campo">
          Código
          <input value={registro ? registro.codigo : "Se asigna al guardar"} readOnly />
        </label>
        <label className="formulario-entrada-gasto__campo">
          Fecha y hora
          <input
            type="datetime-local"
            min={FECHA_HORA_MINIMA}
            max={ahora()}
            value={fechaHora}
            onChange={(e) => setFechaHora(e.target.value)}
            disabled
          />
        </label>
      </div>
      {!registro && (
        <div className="formulario-entrada-gasto__tipo">
          <BotonAccion
            texto={COMPRA}
            variante={esCompra ? "azul" : "turquesa"}
            onClick={() => cambiarTipo(COMPRA)}
          />
          <BotonAccion
            texto={GASTO}
            variante={esCompra ? "turquesa" : "azul"}
            onClick={() => cambiarTipo(GASTO)}
          />
        </div>
      )}

      {esCompra ? (
        <>
          <BarraBusqueda
            valor={busqueda}
            placeholder="Buscar producto activo por nombre"
            onCambiar={setBusqueda}
            onAgregar={agregarProducto}
          />
          <TablaCompra
            productos={productosCompra}
            onCambiar={cambiarProducto}
            onEliminar={quitarProducto}
          />
          <p className="formulario-entrada-gasto__nota">
            Al guardar: el stock de cada producto suma la cantidad comprada y su
            precio de venta cambia al precio nuevo.
          </p>
          <label className="formulario-entrada-gasto__campo">
            Concepto (se arma solo con los productos; máx. 200 caracteres)
            <input value={conceptoCompra} readOnly />
          </label>
          <TotalVenta etiqueta="Importe total" monto={totalCompra} destacado />
        </>
      ) : (
        <>
          <label className="formulario-entrada-gasto__campo">
            Concepto
            <input
              placeholder="Ej. Pago de luz"
              maxLength={MAX_CONCEPTO}
              value={concepto}
              onChange={(e) => setConcepto(e.target.value)}
            />
          </label>
          <CampoImporte
            etiqueta="Importe total"
            valor={importe}
            onCambio={setImporte}
          />
          <p className="formulario-entrada-gasto__nota">
            Un gasto general solo guarda el concepto y el importe: no mueve el
            inventario.
          </p>
        </>
      )}

      {error && <p className="formulario-entrada-gasto__error">{error}</p>}

      <div className="formulario-entrada-gasto__botones">
        <BotonAccion texto="Cancelar" variante="naranja" onClick={onCancelar} />
        <button type="submit" className="boton-accion boton-accion--verde">
          Guardar
        </button>
      </div>
    </form>
  );
}
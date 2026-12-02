import { listarVentas } from './ventas';
import { listarGastos } from './gastos';
import { listarProductos } from './inventario';

const LOTE = 100; // máximo que acepta el backend por petición
const MAX_LOTES = 20; // tope de seguridad: 2000 registros por consulta

async function todasLasVentas(desde, hasta) {
  const todas = [];
  for (let i = 0; i < MAX_LOTES; i++) {
    const lote = await listarVentas({ desde, hasta, limit: LOTE, offset: i * LOTE });
    todas.push(...lote);
    if (lote.length < LOTE) break;
  }
  return todas;
}

async function todosLosGastos(desde, hasta) {
  const todos = [];
  for (let i = 0; i < MAX_LOTES; i++) {
    const pagina = await listarGastos({ desde, hasta, limit: LOTE, offset: i * LOTE });
    todos.push(...pagina.items);
    if (todos.length >= pagina.total) break;
  }
  return todos;
}

// Todos los productos, con la opción de incluir los desactivados
async function todosLosProductos(incluirInactivos) {
  const todos = [];
  for (let i = 0; i < MAX_LOTES; i++) {
    const lote = await listarProductos({
      skip: i * LOTE,
      limit: LOTE,
      incluir_inactivos: incluirInactivos,
    });
    todos.push(...lote);
    if (lote.length < LOTE) break;
  }
  return todos;
}

// "2026-01-02T10:15:00" -> "2026-01-02"
const soloFecha = (iso) => (iso ? iso.slice(0, 10) : '');

// Existencias de hoy. Mismo criterio que Inventario: existencia <= mínimo.
// Los más críticos primero.
export async function obtenerBajoStock() {
  const productos = await todosLosProductos(false); // solo activos
  return productos
    .filter((p) => p.stock <= p.stockmin)
    .map((p) => ({
      id: p.id_producto,
      codigo: p.codigo,
      nombre: p.nombre,
      existencia: p.stock,
      minimo: p.stockmin,
    }))
    .sort((a, b) => a.existencia - a.minimo - (b.existencia - b.minimo));
}

// Ventas y gastos (gastos generales + compras de mercancía) del periodo
export async function obtenerReporte(desde, hasta) {
  const [ventas, gastos, productos] = await Promise.all([
    todasLasVentas(desde, hasta),
    todosLosGastos(desde, hasta),
    todosLosProductos(true), // incluye desactivados: solo para mostrar nombres
  ]);

  const nombres = {};
  productos.forEach((p) => {
    nombres[p.id_producto] = p.nombre;
  });
  const nombreDe = (id) => nombres[id] ?? `Producto #${id}`;

  return {
    ventas: ventas.map((v) => ({
      id: v.id_venta,
      codigo: v.codigo,
      productos: v.detalles.map((d) => `${nombreDe(d.id_producto)} x${d.cantidad}`).join(', '),
      total: Number(v.total),
      fecha: soloFecha(v.fecha),
    })),

    gastos: gastos.map((g) => ({
      id: g.id_gasto,
      concepto:
        g.tipo === 'entrada'
          ? `Compra de mercancía: ${g.concepto ?? ''}`
          : g.concepto ?? '',
      fecha: soloFecha(g.fecha),
      monto: Number(g.monto),
    })),
  };
}
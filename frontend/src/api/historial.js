import { api } from './cliente';

export const MOVIMIENTOS_POR_PAGINA = 5;

const LOTE_COMPLETO = 100; // máximo que acepta el backend por petición
const MAX_LOTES = 20; // tope de seguridad: 2000 movimientos en el PDF

const ACCION = { insertar: 'Insertó', actualizar: 'Actualizó' };
const TABLA = {
  tbl_usuarios: 'Usuarios',
  tbl_producto: 'Productos',
  tbl_categorias: 'Categorías',
  tbl_venta: 'Ventas',
  tbl_detalle_venta: 'Detalle de venta',
  tbl_gasto: 'Gastos',
  tbl_detalle_entrada: 'Detalle de entrada',
};
const CAMPO = {
  telefono: 'Teléfono',
  nombre: 'Nombre',
  estado: 'Estado',
  rol: 'Rol',
  privilegios: 'Privilegios',
  cambio_password: 'Contraseña',
};

function textoValor(clave, valor) {
  if (clave === 'cambio_password') return 'cambiada';
  if (Array.isArray(valor)) return valor.join(', ');
  return String(valor);
}

// '{"estado":"activo"}' -> ['Estado: activo']
function formatearDatos(texto) {
  if (!texto) return [];
  try {
    return Object.entries(JSON.parse(texto)).map(
      ([clave, valor]) => `${CAMPO[clave] ?? clave}: ${textoValor(clave, valor)}`
    );
  } catch {
    return [texto]; // si no es JSON, se muestra tal cual
  }
}

function aMovimiento(h) {
  return {
    id: h.id_his,
    fechaHora: h.fecha ? h.fecha.replace('T', ' ').slice(0, 16) : '—',
    idUsuario: h.id_usuario,
    accion: ACCION[h.accion] ?? h.accion,
    tabla: TABLA[h.tabla] ?? h.tabla,
    idRegistro: h.id_registro,
    datosAnteriores: formatearDatos(h.datos_anteriores),
    datosNuevos: formatearDatos(h.datos_nuevos),
    ip: h.ip ?? '—',
  };
}

export async function listarHistorial(filtros = {}, limite = MOVIMIENTOS_POR_PAGINA) {
  const params = new URLSearchParams({ limit: String(limite) });
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor) params.set(clave, valor); // un offset de 0 no se manda: es el valor por defecto
  });
  const pagina = await api(`/api/historial?${params}`);
  return { total: pagina.total, items: pagina.items.map(aMovimiento) };
}

// Todos los movimientos que cumplen los filtros (para el PDF)
export async function listarHistorialCompleto(filtros = {}) {
  const todos = [];
  let total = 0;
  for (let i = 0; i < MAX_LOTES; i++) {
    const pagina = await listarHistorial(
      { ...filtros, offset: i * LOTE_COMPLETO },
      LOTE_COMPLETO
    );
    total = pagina.total;
    todos.push(...pagina.items);
    if (todos.length >= total) break;
  }
  return { total, items: todos };
}
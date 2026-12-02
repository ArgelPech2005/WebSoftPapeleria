// inventario.js
import { api } from './cliente';

// Arma el query string ignorando valores null, undefined o ''
function armarQuery(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== '') {
            query.append(clave, valor);
        }
    });
    const texto = query.toString();
    return texto ? `?${texto}` : '';
}

// ---------- CATEGORÍAS ----------

// GET /api/catalogo/categorias  (limit máx. 100, por defecto 100)
export function listarCategorias({ skip = 0, limit = 100, buscar } = {}) {
    return api(`/api/catalogo/categorias${armarQuery({ skip, limit, buscar })}`);
}

// POST /api/catalogo/categorias  -> 201
export function crearCategoria({ nombre }) {
    return api('/api/catalogo/categorias', {
        method: 'POST',
        body: { nombre },
    });
}

// ---------- PRODUCTOS ----------

// GET /api/catalogo/productos  (limit máx. 100, por defecto 50)
export function listarProductos({
    skip = 0,
    limit = 50,
    buscar,
    id_cat,
    incluir_inactivos = false,
} = {}) {
    return api(
        `/api/catalogo/productos${armarQuery({ skip, limit, buscar, id_cat, incluir_inactivos })}`
    );
}

// POST /api/catalogo/productos  -> 201
// codigo debe cumplir ^[A-Z]{3}\d{2}-\d{5}$  (ej. "ABC12-34567")
export function crearProducto({
    codigo,
    nombre,
    precio,
    stock = 0,
    stockmin = 0,
    estado = 'activo',
    id_cat = null,
}) {
    return api('/api/catalogo/productos', {
        method: 'POST',
        body: { codigo, nombre, precio, stock, stockmin, estado, id_cat },
    });
}

// PATCH /api/catalogo/productos/{producto_id}
// Solo acepta: precio, stock, stockmin, estado, id_cat (todos opcionales)
export function actualizarProducto(producto_id, cambios) {
    return api(`/api/catalogo/productos/${producto_id}`, {
        method: 'PATCH',
        body: cambios,
    });
}

// PATCH /api/catalogo/productos/{producto_id}/desactivar  -> 204 (api() devuelve null)
export function desactivarProducto(producto_id) {
    return api(`/api/catalogo/productos/${producto_id}/desactivar`, {
        method: 'PATCH',
    });
}

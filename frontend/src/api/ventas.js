// ventas.js
import { api } from './cliente';

// POST /api/ventas  -> 201 (requiere privilegio "ventas")
// detalles: [{ id_producto, cantidad }]  (1 a 100 líneas, sin productos repetidos)
export function crearVenta({ detalles }) {
    return api('/api/ventas', {
        method: 'POST',
        body: { detalles },
    });
}

// GET /api/ventas  (requiere privilegio "reportes")
// desde / hasta en formato "YYYY-MM-DD"; limit máx. 100 (default 50); usa offset, no skip
export function listarVentas({ desde, hasta, limit = 50, offset = 0 } = {}) {
    const query = new URLSearchParams({ limit, offset });
    if (desde) query.append('desde', desde);
    if (hasta) query.append('hasta', hasta);
    return api(`/api/ventas?${query.toString()}`);
}

// GET /api/ventas/{id_venta}  (requiere privilegio "reportes")
export function obtenerVenta(id_venta) {
    return api(`/api/ventas/${id_venta}`);
}
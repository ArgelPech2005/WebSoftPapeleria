import { api } from './cliente';

// GET /api/gastos
export function listarGastos({ tipo, desde, hasta, limit = 10, offset = 0 } = {}) {
    const query = new URLSearchParams({ limit, offset });
    if (tipo) query.append('tipo', tipo);
    if (desde) query.append('desde', desde);
    if (hasta) query.append('hasta', hasta);
    return api(`/api/gastos?${query.toString()}`);
}

// GET /api/gastos/{id_gasto}
export function obtenerGasto(id_gasto) {
    return api(`/api/gastos/${id_gasto}`);
}

export function crearGasto(datos) {
    return api('/api/gastos', {
        method: 'POST',
        body: datos,
    });
}
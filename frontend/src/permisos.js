import {FaBoxOpen, FaShoppingCart,FaFileInvoiceDollar,FaBook, FaUsers} from 'react-icons/fa';

export const MODULOS = [
    { texto: 'INVENTARIO', ruta: '/productos', icono: FaBoxOpen,privilegios: 'productos' },
    { texto: 'VENTAS', ruta: '/ventas', icono: FaShoppingCart, privilegios: 'ventas' },
    { texto: 'REPORTES', ruta: '/reportes', icono: FaBook, privilegios: 'reportes' },
    { texto: 'USUARIOS', ruta: '/usuarios', icono: FaUsers, soloadmin: true },
    { texto: 'ENTRADAS Y GASTOS', ruta: '/entradas-gastos', icono: FaFileInvoiceDollar, privilegios: 'entradas_gastos' },
];

// Usuario protegido: no se puede desactivar ni cambiarle el teléfono de acceso
export const TELEFONO_PROTEGIDO = "9090909090";
export const esUsuarioProtegido = (usuario) => usuario?.telefono === TELEFONO_PROTEGIDO;

// Desactivar: nunca al protegido; a otros administradores, solo el protegido
export function puedeDesactivar(actual, objetivo) {
    if (esUsuarioProtegido(objetivo)) return false;
    if (objetivo?.rol?.toLowerCase() === "administrador") return esUsuarioProtegido(actual);
    return true;
}

export function puede(usuario, {privilegios, soloadmin}) {
    if (usuario?.rol === "administrador") return true;
    if (soloadmin) return false;
    return usuario?.privilegios?.includes(privilegios) ?? false;
}


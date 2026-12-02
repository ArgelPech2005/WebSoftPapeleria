import {api} from "./cliente";
const PRIV_A_TEXTO = {
    productos: 'Productos',
    ventas: 'Ventas',
    reportes: 'Reportes',
    entradas_gastos: 'Entradas y gastos',
};
const TEXTO_A_PRIV = Object.fromEntries(
    Object.entries(PRIV_A_TEXTO).map(([clave, texto]) => [texto, clave])
);
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// backend -> lo que espera la vista
function aUsuario(u) {
  return {
    id: u.id_usuario,
    nombre: u.nombre,
    telefono: u.telefono,
    rol: mayuscula(u.rol),
    estado: mayuscula(u.estado),
    privilegios:
      u.rol === 'administrador' ? ['Todos'] : u.privilegios.map((p) => PRIV_A_TEXTO[p]),
  };
}

// formulario -> lo que espera el backend
function aPayload(d) {
  const payload = {
    nombre: d.nombre,
    telefono: d.telefono,
    rol: d.rol.toLowerCase(),
    estado: d.estado.toLowerCase(),
    privilegios:
      d.rol === 'Administrador'
        ? Object.keys(PRIV_A_TEXTO)
        : d.privilegios.map((p) => TEXTO_A_PRIV[p]),
  };
  if (d.contrasena) payload.password = d.contrasena; // vacía = no se envía
  return payload;
}

export async function listarUsuarios() {
  const datos = await api('/api/usuarios');
  return datos.map(aUsuario);
}

export async function crearUsuario(datos) {
  return aUsuario(await api('/api/usuarios', { method: 'POST', body: aPayload(datos) }));
}

export async function actualizarUsuario(id, datos) {
  return aUsuario(await api(`/api/usuarios/${id}`, { method: 'PATCH', body: aPayload(datos) }));
}

export async function cambiarEstadoUsuario(id, estado) {
  return aUsuario(
    await api(`/api/usuarios/${id}`, { method: 'PATCH', body: { estado: estado.toLowerCase() } })
  );
}
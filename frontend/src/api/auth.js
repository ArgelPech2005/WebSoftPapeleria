import { api } from './cliente';
export async function iniciarSesion({ telefono, password }) {
    // Del JSON que responde el backend, sacamos access_token y lo guardamos en localStorage
    // 1. Inicia sesión y guarda el token
    const { access_token } = await api('/api/auth/login', {
        method: 'POST',
        body: { telefono, password },
    });
    localStorage.setItem('token', access_token);
    // 2. Pide tus datos; api() agrega el header Authorization
    const usuario = await api('/api/auth/me');
    localStorage.setItem('usuario', JSON.stringify(usuario));
    return usuario;

}
export function obtenerUsuario() {
    return JSON.parse(localStorage.getItem('usuario'));
}

export async function cerrarSesion() {
    try {
        //api() manda el header Authorization con el token
        await api('/api/auth/logout', { method: 'POST' });
    } finally {
        //se borra el token y el usuario aunque falle la petición
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    }
}

export async function refrescarUsuario() {
  const usuario = await api('/api/auth/me');
  localStorage.setItem('usuario', JSON.stringify(usuario));
  return usuario;
}
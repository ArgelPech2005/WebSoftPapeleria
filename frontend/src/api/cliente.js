const API_URL = import.meta.env.VITE_API_URL;
const SIN_SINCRONIZAR = ['/api/auth/login', '/api/auth/logout', '/api/auth/me'];

async function sincronizarUsuario() {
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    if (!res.ok) return;
    const nuevo = JSON.stringify(await res.json());
    if (nuevo !== localStorage.getItem('usuario')) {
      localStorage.setItem('usuario', nuevo);
      window.dispatchEvent(new Event('usuario-actualizado'));
    }
  } catch {
    // si falla, no interrumpe la petición original
  }
}
export async function api(ruta,{ method = 'GET', body } = {}) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}${ruta}`, {
        method,
        headers: {
            ...(body && { 'Content-Type': 'application/json' }),
            ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: body ? JSON.stringify(body) : undefined, //objeto a json
    });
    // fetch no lanza error con un 401 o 500 , hay que revisarlo     
    if (!res.ok) {
        if (res.status === 401 && ruta !=="/api/auth/login") {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            window.location.href = import.meta.env.BASE_URL + 'login';
        }
        const error = await res.json().catch(() => ({}));
        const mensaje = Array.isArray(error.detail) // error 422
            ? error.detail.map((e) => e.msg).join('. ')
            : error.detail;
        throw new Error(mensaje || `Error en la petición ${res.status}`);
    }
    //Aqui React recibe el json. Un 204 viene vacio
    const datos = res.status === 204 ? null : await res.json();
    if (!SIN_SINCRONIZAR.includes(ruta)) sincronizarUsuario();
    return datos;
}

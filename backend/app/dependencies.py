from collections.abc import Callable, Iterator
from dataclasses import dataclass

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decodificar_token
from app.db.session import SESIONES_POR_ROL, SesionAuth
from app.modules.usuarios.models import Usuario

bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class UsuarioActual:
    id_usuario: int
    rol: str
    privilegios: frozenset[str]
    jti: str


def get_current_user(
    cred: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> UsuarioActual:
    no_autorizado = HTTPException(
        status_code=401,
        detail="No autenticado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if cred is None:
        raise no_autorizado
    try:
        payload = decodificar_token(cred.credentials)
    except jwt.InvalidTokenError:
        raise no_autorizado

    #Se cierra aquí para no ocupar dos conexiones durante toda la petición
    with SesionAuth() as db:
        u = db.get(Usuario, int(payload["sub"]))
        if u is None or u.estado != "activo" or u.sesion != payload["jti"]:
            raise no_autorizado
        return UsuarioActual(u.id_usuario, u.rol, frozenset(u.privilegios), u.sesion)


def get_db(
    usuario: UsuarioActual = Depends(get_current_user),
) -> Iterator[Session]:
    fabrica = SESIONES_POR_ROL.get(usuario.rol)
    if fabrica is None:  #rol desconocido: se niega; nunca usar admin por defecto
        raise HTTPException(status_code=403, detail="Rol sin acceso")
    with fabrica() as db:
        yield db


def requiere_privilegio(privilegio: str) -> Callable[..., UsuarioActual]:
    def verificar(
        usuario: UsuarioActual = Depends(get_current_user),
    ) -> UsuarioActual:
        if usuario.rol != "administrador" and privilegio not in usuario.privilegios:
            raise HTTPException(status_code=403, detail=f"Se requiere privilegio: {privilegio}")
        return usuario
    return verificar

def requiere_administrador(
    usuario: UsuarioActual = Depends(get_current_user),
) -> UsuarioActual:
    if usuario.rol != "administrador":
        raise HTTPException(status_code=403, detail="Solo para administradores")
    return usuario
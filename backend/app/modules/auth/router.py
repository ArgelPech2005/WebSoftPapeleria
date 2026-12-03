from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_auth_db
from app.dependencies import UsuarioActual, get_current_user
from app.modules.auth import service
from app.modules.auth.schemas import LoginIn, TokenOut
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UsuarioOut

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=TokenOut)
def login(datos: LoginIn, request: Request, db: Session = Depends(get_auth_db),):
    if request.client is None:
        raise HTTPException(status_code=400, detail="No se pudo determinar la IP")

    try:
        return service.autenticar(db, datos, request.client.host)
    except service.CredencialesInvalidas:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Teléfono o contraseña incorrectos",)
    except service.LoginBloqueado:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Demasiados intentos. Cuenta bloqueada por 15 minutos",)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(actual: UsuarioActual = Depends(get_current_user), db: Session = Depends(get_auth_db)):
    service.cerrar_sesion(db, actual.id_usuario, actual.jti)



@router.get("/me", response_model=UsuarioOut)
def me(actual: UsuarioActual = Depends(get_current_user), db: Session = Depends(get_auth_db),):
    usuario = db.get(Usuario, actual.id_usuario)
    if usuario is None: 
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No autenticado",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return usuario
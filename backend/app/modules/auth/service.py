import secrets
from datetime import datetime, timedelta, timezone
from uuid import uuid4
from zoneinfo import ZoneInfo

from sqlalchemy import case, delete, or_, select, update
from sqlalchemy.dialects.mysql import insert
from sqlalchemy.orm import Session

from app.core.security import crear_token, hashear_password, verificar_password
from app.modules.auth.models import ControlLogin
from app.modules.auth.schemas import LoginIn, TokenOut
from app.modules.usuarios.models import Usuario

MAX_INTENTOS = 5
DURACION_BLOQUEO = timedelta(minutes=15)
VENTANA_INTENTOS = timedelta(minutes=15)
HASH_FALSO = hashear_password(secrets.token_urlsafe(32))

class CredencialesInvalidas(Exception):
    pass

class LoginBloqueado(Exception):
    pass

TZ_MERIDA = ZoneInfo("America/Merida")

def _ahora() -> datetime:
    return datetime.now(TZ_MERIDA).replace(tzinfo=None)

def _verificar_bloqueo(db: Session, telefono: str, ip: str, ahora: datetime) -> None:
    control = db.get(ControlLogin, (telefono, ip))
    if control and control.bloqueado_hasta and control.bloqueado_hasta > ahora:
        raise LoginBloqueado()

def _registrar_fallo(db: Session, telefono: str, ip: str, ahora: datetime) -> None:
    sentencia = insert(ControlLogin).values(
        telefono=telefono,
        ip=ip,
        intentos=1,
        ultimo_fallo=ahora,
        bloqueado_hasta=None,
    )
    reiniciar = or_(
        ControlLogin.ultimo_fallo.is_(None),
        ControlLogin.ultimo_fallo < ahora - VENTANA_INTENTOS,
    )
    sentencia = sentencia.on_duplicate_key_update(
        [
            ("intentos", case((reiniciar,1), else_=ControlLogin.intentos + 1)),
            (
                "bloqueado_hasta",
                case(
                    (ControlLogin.intentos >= MAX_INTENTOS, ahora + DURACION_BLOQUEO),
                    else_=None,
                ),
            ),
            ("ultimo_fallo", ahora),
        ]
    )

    db.execute(sentencia)

def autenticar(db: Session, datos: LoginIn, ip: str) -> TokenOut:
    ahora = _ahora()

    _verificar_bloqueo(db, datos.telefono, ip, ahora)

    usuario = db.scalar(select(Usuario).where(Usuario.telefono == datos.telefono))

    hash_guardado = usuario.pass_hash if usuario else HASH_FALSO
    password_ok = verificar_password(datos.password, hash_guardado)

    if usuario is None or not password_ok or usuario.estado != "activo":
        _registrar_fallo(db, datos.telefono, ip, ahora)
        db.commit()
        raise CredencialesInvalidas()

    db.execute(
        delete(ControlLogin).where(
            ControlLogin.telefono == datos.telefono,
            ControlLogin.ip == ip,
        )
    )

    jti = str(uuid4())
    usuario.sesion = jti
    token = crear_token(usuario.id_usuario, jti)

    db.commit()

    return TokenOut(access_token=token)


def cerrar_sesion(db: Session, id_usuario: int, jti: str) -> None:
    db.execute(
        update(Usuario)
        .where(Usuario.id_usuario == id_usuario, Usuario.sesion == jti)
        .values(sesion=None)
    )
    db.commit()
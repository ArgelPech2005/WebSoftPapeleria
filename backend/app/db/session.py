from collections.abc import Iterator

from pydantic import SecretStr
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings


def _crear_fabrica(url: SecretStr) -> sessionmaker[Session]:
    engine = create_engine(
        url.get_secret_value(),
        pool_pre_ping=True,
        pool_recycle=3600,
        connect_args={"init_command": "SET time_zone = '-06:00'"},
    )
    return sessionmaker(bind=engine, autoflush=False)

SesionAuth = _crear_fabrica(settings.DBVISTA_URL)

SESIONES_POR_ROL = {
    "administrador": _crear_fabrica(settings.DBADMIN_URL),
    "vendedor": _crear_fabrica(settings.DBVENDEDOR_URL),
}


def get_auth_db() -> Iterator[Session]:
    with SesionAuth() as db:
        yield db
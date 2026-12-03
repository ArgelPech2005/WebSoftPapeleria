from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status, Request
from sqlalchemy.orm import Session

from app.dependencies import UsuarioActual, get_db, requiere_privilegio
from app.modules.ventas import service
from app.modules.ventas.schemas import VentaCreate, VentaFiltros, VentaOut

router = APIRouter(prefix="/api/ventas", tags=["ventas"])


@router.post("", response_model=VentaOut, status_code=status.HTTP_201_CREATED)
def crear_venta(
    datos: VentaCreate,
    request: Request,
    actual: UsuarioActual = Depends(requiere_privilegio("ventas")),
    db: Session = Depends(get_db),
):
    ip = request.client.host if request.client else None
    try:
        # El vendedor sale del token, no del cuerpo de la petición
        return service.crear(db, datos, actual.id_usuario, ip)
    except service.VentaRechazada as error:
        raise HTTPException(status.HTTP_409_CONFLICT, detail="Algo salió mal al procesar la venta")


@router.get("", response_model=list[VentaOut], dependencies=[Depends(requiere_privilegio("reportes"))])
def listar_ventas(filtros: Annotated[VentaFiltros, Query()], db: Session = Depends(get_db)):
    return service.listar(db, filtros)


@router.get( "/{id_venta}",response_model=VentaOut, dependencies=[Depends(requiere_privilegio("reportes"))])
def obtener_venta(id_venta: int = Path(gt=0), db: Session = Depends(get_db)):
    try:
        return service.obtener(db, id_venta)
    except service.VentaNoEncontrada:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Venta no encontrada")
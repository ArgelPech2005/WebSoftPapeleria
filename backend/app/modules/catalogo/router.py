from fastapi import APIRouter, Depends, HTTPException, Path, Query, status, Request
from sqlalchemy.orm import Session

from app.modules.catalogo import service
from app.modules.catalogo.schemas import CategoriaCreate, CategoriaOut, ProductoCreate, ProductoUpdate, ProductoOut

from app.db.session import get_auth_db
from app.dependencies import UsuarioActual, get_current_user, get_db,requiere_privilegio

router = APIRouter(prefix="/api/catalogo", tags=["catalogo"])

escritura = [Depends(requiere_privilegio("productos"))]

#Categorias
@router.get("/categorias", response_model=list[CategoriaOut])
def listar_categorias(
    skip: int = Query(0, ge=0), 
    limit: int = Query(100, ge=1, le=100), 
    buscar: str | None = Query(None, max_length=100), 
    db: Session = Depends(get_db),):

    return service.listar_categorias(db, skip, limit, buscar)

@router.post("/categorias", response_model=CategoriaOut, status_code=status.HTTP_201_CREATED, dependencies=escritura)
def crear_categoria(
    data: CategoriaCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario: UsuarioActual = Depends(get_current_user),
):
    ip = request.client.host if request.client else None
    return service.crear_categoria(db, data, usuario.id_usuario, ip)

#Productos
@router.get("/productos", response_model=list[ProductoOut])
def listar_productos(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    buscar: str | None = Query(None, max_length=100),
    id_cat: int | None = Query(None, gt=0),
    incluir_inactivos: bool = False,
    db: Session = Depends(get_db),
):
    return service.obtener_productos(db, skip, limit, buscar, id_cat, incluir_inactivos)

@router.post("/productos", response_model=ProductoOut, status_code=status.HTTP_201_CREATED, dependencies=escritura)
def crear_producto(
    data: ProductoCreate,
    request: Request,
    db: Session = Depends(get_db),
    usuario: UsuarioActual = Depends(get_current_user),
):
    ip = request.client.host if request.client else None
    return service.crear_producto(db, data, usuario.id_usuario, ip)

@router.patch("/productos/{producto_id}", response_model=ProductoOut, dependencies=escritura)
def actualizar_producto(
    data: ProductoUpdate,
    request: Request,
    producto_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
    usuario: UsuarioActual = Depends(get_current_user),
):
    ip = request.client.host if request.client else None
    return service.actualizar_producto(db, producto_id, data, usuario.id_usuario, ip)

@router.patch("/productos/{producto_id}/desactivar", status_code=status.HTTP_204_NO_CONTENT, dependencies=escritura)
def eliminar_producto(
    request: Request,
    producto_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
    usuario: UsuarioActual = Depends(get_current_user),
):
    ip = request.client.host if request.client else None
    service.eliminar_producto(db, producto_id, usuario.id_usuario, ip)
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.modules.gastos.models import DetalleEntrada
    from app.modules.ventas.models import DetalleVenta


class Categoria(Base):
    __tablename__ = "tbl_categorias"

    id_cat: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100))

    productos: Mapped[list["Producto"]] = relationship(back_populates="categoria")


class Producto(Base):
    __tablename__ = "tbl_producto"

    id_producto: Mapped[int] = mapped_column(primary_key=True)
    codigo: Mapped[str] = mapped_column(String(20), unique=True)
    nombre: Mapped[str] = mapped_column(String(100))
    precio: Mapped[Decimal] = mapped_column(Numeric(10,2))
    stock: Mapped[int] = mapped_column(server_default="0")
    stockmin: Mapped[int] = mapped_column(server_default="0")
    estado: Mapped[str] = mapped_column(String(20), server_default="activo")
    id_cat: Mapped[int] = mapped_column(ForeignKey("tbl_categorias.id_cat"))

    categoria: Mapped[Optional["Categoria"]] = relationship(back_populates="productos")
    detalles_venta: Mapped[list["DetalleVenta"]] = relationship(back_populates="producto")
    detalles_entrada: Mapped[list["DetalleEntrada"]] = relationship(back_populates="producto")
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

#Tipos reutilizables: se definen una vez y se usan en Create, Update y Out
Estado = Literal["activo", "inactivo"]
Codigo = Annotated[
    str, Field(min_length=1, max_length=20, pattern=r"^[A-Z]{3}\d{2}-\d{5}$")
]
Nombre = Annotated[str, Field(min_length=1, max_length=100)]
Precio = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]
Cantidad = Annotated[int, Field(ge=0, le=1_000_000)]


#Categoria
class CategoriaBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    nombre: str = Field(min_length=1, max_length=100)


class CategoriaCreate(CategoriaBase):
    pass


class CategoriaOut(CategoriaBase):
    model_config = ConfigDict(from_attributes=True)

    id_cat: int


#Producto
class ProductoBase(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    codigo: Codigo
    nombre: Nombre
    precio: Precio
    stock: Cantidad = 0
    stockmin: Cantidad = 0
    estado: Estado = "activo"
    id_cat: int 

class ProductoCreate(ProductoBase):
    """Lo que React envía al crear."""


class ProductoUpdate(BaseModel):
    """PATCH: todo opcional, pero ningún campo obligatorio puede ir en null."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    precio: Precio | None = None
    stock: Cantidad | None = None
    stockmin: Cantidad | None = None
    estado: Estado | None = None
    id_cat: int | None = Field(default=None, gt=0)  #este sí puede quedar en null

    @field_validator("precio", "stock", "stockmin", "estado")
    @classmethod
    def rechazar_nulo(cls, valor):
        #Rechaza null explícito; omitir el campo sigue siendo válido
        if valor is None:
            raise ValueError("Este campo no puede ser nulo")
        return valor

    @model_validator(mode="after")
    def al_menos_un_campo(self):
        if not self.model_fields_set:
            raise ValueError("Debes enviar al menos un campo a actualizar")
        return self

class ProductosPaginacion(BaseModel):  #query params del listado
    model_config = ConfigDict(extra="forbid")

    limit: int = Field(default=10, ge=1, le=100)
    offset: int = Field(default=0, ge=0)



class ProductoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_producto: int
    codigo: str
    nombre: str
    precio: Decimal
    stock: int
    stockmin: int
    estado: str
    id_cat: int 
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Literal


class ProductCreate(BaseModel):

    name: str = Field(min_length=1, max_length=150)

    category: str = Field(min_length=1, max_length=100)

    price: float = Field(gt=0, le=9999999999.99)

    stock: int = Field(ge=0)


class ProductUpdate(ProductCreate):
    pass


class ProductResponse(ProductCreate):

    id: int

    model_config = ConfigDict(from_attributes=True)


class StockMovementCreate(BaseModel):

    product_id: int = Field(gt=0)

    movement_type: Literal["IN", "OUT"]

    quantity: int = Field(gt=0)

    reason: str = Field(min_length=1, max_length=250)


class StockMovementResponse(StockMovementCreate):

    id: int

    product_name: str

    previous_stock: int

    current_stock: int

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from sqlalchemy.orm import relationship
from backend.database import Base


class Product(Base):

    __tablename__ = "products"

    id = Column(Integer, primary_key=True)

    name = Column(String(150), nullable=False)

    category = Column(String(100), nullable=False)

    price = Column(Numeric(12, 2), nullable=False)

    stock = Column(Integer, default=0, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    movements = relationship(
        "StockMovement",
        back_populates="product",
        passive_deletes="all"
    )

    __table_args__ = (
        CheckConstraint("price > 0"),
        CheckConstraint("stock >= 0"),
    )


class StockMovement(Base):

    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True)

    product_id = Column(
        Integer,
        ForeignKey("products.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    product_name = Column(String(150), nullable=False)

    movement_type = Column(String(10), nullable=False)

    quantity = Column(Integer, nullable=False)

    reason = Column(String(250), nullable=False)

    previous_stock = Column(Integer, nullable=False)

    current_stock = Column(Integer, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    product = relationship(
        "Product",
        back_populates="movements"
    )

    __table_args__ = (
        CheckConstraint("quantity > 0"),
        CheckConstraint("previous_stock >= 0"),
        CheckConstraint("current_stock >= 0"),
        CheckConstraint("movement_type IN ('IN', 'OUT')"),
    )
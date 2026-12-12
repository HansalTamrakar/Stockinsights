from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.models import Product
from backend.schemas import ProductCreate, ProductUpdate


# READ ALL PRODUCTS

def get_products(db: Session):

    statement = select(Product).order_by(Product.id)

    return db.scalars(statement).all()


# READ SINGLE PRODUCT

def get_product(db: Session, product_id: int):

    return db.get(Product, product_id)


# CREATE PRODUCT

def create_product(db: Session, product: ProductCreate):

    new_product = Product(**product.model_dump())

    db.add(new_product)

    db.commit()

    db.refresh(new_product)

    return new_product


# UPDATE PRODUCT

def update_product(
    db: Session,
    product_id: int,
    updated_product: ProductUpdate
):

    product = db.get(Product, product_id)

    if product is None:
        return None

    for key, value in updated_product.model_dump().items():

        setattr(product, key, value)

    db.commit()

    db.refresh(product)

    return product


# DELETE PRODUCT

def delete_product(db: Session, product_id: int):

    product = db.get(Product, product_id)

    if product is None:
        return False

    db.delete(product)

    db.commit()

    return True
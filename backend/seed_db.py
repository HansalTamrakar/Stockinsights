import json

from decimal import Decimal
from pathlib import Path
from sqlalchemy import select

from backend.database import SessionLocal
from backend.models import Product


def seed_products():

    db = SessionLocal()

    try:

        existing_product = db.scalar(
            select(Product.id).limit(1)
        )

        if existing_product is not None:

            print("Products already exist. Skipping seed.")

            return

        file_path = Path(__file__).with_name(
            "demo_analytics.json"
        )

        with file_path.open(encoding="utf-8") as file:

            data = json.load(file)

        for item in data["productData"]:

            quantity = item["quantity"]

            if quantity <= 0:
                raise ValueError(
                    f"Invalid quantity for {item['name']}"
                )

            price = (
                Decimal(str(item["revenue"]))
                / Decimal(str(quantity))
            ).quantize(Decimal("0.01"))

            product = Product(
                name=item["name"],
                category=item["category"],
                price=price,
                stock=quantity
            )

            db.add(product)

        db.commit()

        print("Demo products inserted successfully!")

    except Exception:

        db.rollback()

        raise

    finally:

        db.close()


if __name__ == "__main__":

    seed_products()
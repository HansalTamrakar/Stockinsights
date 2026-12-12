import json
from decimal import Decimal, InvalidOperation, ROUND_HALF_EVEN
from pathlib import Path

from sqlalchemy import select, text

from backend.database import SessionLocal
from backend.models import Product


class SeedConflict(Exception):
    pass


def load_products():
    path = Path(__file__).with_name("demo_analytics.json")
    with path.open(encoding="utf-8") as fixture:
        items = json.load(fixture, parse_float=Decimal)["productData"]

    if not isinstance(items, list) or len(items) != 5:
        raise ValueError("Expected five demo products.")

    products = {}
    for item in items:
        product_id = item["id"]
        stock = item["quantity"]
        name, category = item["name"], item["category"]
        revenue = item["revenue"]
        for value in (product_id, stock):
            if type(value) is not int or not 0 < value <= 2147483647:
                raise ValueError("Invalid product ID or quantity.")
        if product_id in products:
            raise ValueError("Duplicate demo product ID.")
        for value, limit in ((name, 150), (category, 100)):
            if not isinstance(value, str) or not value.strip() or "\x00" in value or len(value) > limit:
                raise ValueError("Invalid product name or category.")
        if type(revenue) not in (int, Decimal) or not Decimal(revenue).is_finite():
            raise ValueError("Invalid revenue.")
        price = (Decimal(revenue) / stock).quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)
        if not 0 < price <= Decimal("9999999999.99"):
            raise ValueError("Invalid unit price.")
        products[product_id] = Product(
            id=product_id, name=name, category=category, stock=stock, price=price
        )
    return products


def seed_products():
    products = load_products()
    with SessionLocal.begin() as db:
        if db.scalar(text("SELECT current_database()")) != "stocksense":
            raise SeedConflict("Expected the stocksense database.")

        # Serialize the existence check and inserts against other product writers.
        db.execute(text("LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE"))
        existing = db.scalars(select(Product).where(Product.id.in_(products))).all()
        for row in existing:
            expected = products[row.id]
            if any(getattr(row, key) != getattr(expected, key)
                   for key in ("name", "category", "price", "stock")):
                raise SeedConflict(f"Conflicting product ID {row.id}.")
        if len(existing) == len(products):
            return False
        if db.scalar(select(Product.id).limit(1)) is not None:
            raise SeedConflict("Inventory is nonempty and the demo dataset is incomplete.")

        db.add_all(products.values())
        db.flush()
        # Advance only after all inserts succeed. Never rewind a higher sequence.
        db.execute(text("""
            WITH seq AS (
                SELECT pg_get_serial_sequence('products', 'id')::regclass AS id
            )
            SELECT setval(id, :highest, true) FROM seq
            WHERE COALESCE(pg_sequence_last_value(id), 0) <= :highest
        """), {"highest": max(products)})
    return True


if __name__ == "__main__":
    try:
        inserted = seed_products()
    except SeedConflict as error:
        raise SystemExit(f"Seed stopped. {error} No products changed.") from None
    except (ValueError, KeyError, TypeError, InvalidOperation, OSError):
        raise SystemExit("Seed failed. Check the five products in demo_analytics.json.") from None
    except Exception:
        raise SystemExit("Seed failed. Check PostgreSQL connectivity and permissions.") from None
    print("Inserted five demo products." if inserted else "All five demo products match. Skipping seed.")

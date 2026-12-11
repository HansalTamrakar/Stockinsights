import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

from backend.schemas import (
    StockMovementCreate,
    StockMovementResponse
)
from backend.schemas import ProductCreate, ProductUpdate
app = FastAPI(
    title="StockSense API",
    description="Inventory Management and Analytics API",
    version="1.0.0"
)

# CORS Configuration

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

with Path(__file__).with_name("demo_analytics.json").open(encoding="utf-8") as fixture:
    demo_analytics = json.load(fixture)

# Initialize editable inventory from the product data used by the demo charts.
products = [
    {
        "id": product["id"],
        "name": product["name"],
        "category": product["category"],
        "price": round(product["revenue"] / product["quantity"], 2),
        "stock": product["quantity"],
    }
    for product in demo_analytics["productData"]
]

next_product_id = max(
    (product["id"] for product in products),
    default=0
) + 1


LOW_STOCK_THRESHOLD = 10


# ==============================
# SYSTEM ENDPOINTS
# ==============================

@app.get("/")
def home():
    return {"message": "Welcome to StockSense"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "StockSense API"
    }


# ==============================
# PRODUCT ENDPOINTS
# ==============================

@app.get("/products")
def get_products():
    return products


@app.get("/products/{product_id}")
def get_product(product_id: int):

    for product in products:
        if product["id"] == product_id:
            return product

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )


@app.post("/products")
def create_product(product: ProductCreate):

    global next_product_id

    new_product = {
        "id": next_product_id,
        **product.model_dump()
    }

    next_product_id += 1

    products.append(new_product)

    return new_product


# ==============================
# INVENTORY ENDPOINTS
# ==============================

@app.get("/inventory/summary")
def inventory_summary():

    return {
        "total_products": len(products),

        "total_stock": sum(
            p["stock"] for p in products
        ),

        "inventory_value": sum(
            p["price"] * p["stock"]
            for p in products
        ),
        "low_stock_products": sum(
            1 for p in products if 0 < p["stock"] <= LOW_STOCK_THRESHOLD
        ),
        "out_of_stock_products": sum(1 for p in products if p["stock"] == 0),
    }


# ==============================
# ANALYTICS ENDPOINTS
# ==============================

@app.get("/analytics/dashboard")
def dashboard_analytics():
    keys = (
        "monthlyData", "categoryData", "warehouseData", "productData",
        "stockStatusData", "forecastData", "fulfillmentData",
        "recentTransactions", "activityHeatmap",
    )
    return {
        "inventory": inventory_summary(),
        **{key: demo_analytics[key] for key in keys},
    }


@app.get("/analytics/advanced")
def advanced_analytics():
    keys = ("supplierData", "inventoryAgeData", "abcData", "productData", "warehouseData")
    return {key: demo_analytics[key] for key in keys}


@app.get("/analytics/summary")
def analytics_summary():

    return {
        "total_products": len(products),

        "total_units": sum(
            p["stock"] for p in products
        ),

        "inventory_value": sum(
            p["price"] * p["stock"]
            for p in products
        ),

        "low_stock_products": sum(
            1 for p in products
            if p["stock"] <= LOW_STOCK_THRESHOLD
        )
    }


@app.get("/analytics/categories")
def category_analytics():

    categories = {}

    for product in products:

        category = product["category"]

        if category not in categories:
            categories[category] = {
                "category": category,
                "units": 0,
                "value": 0
            }

        categories[category]["units"] += product["stock"]

        categories[category]["value"] += (
            product["price"] * product["stock"]
        )

    return list(categories.values())

@app.put("/products/{product_id}")
def update_product(
    product_id: int,
    updated_product: ProductUpdate
):
    for product in products:

        if product["id"] == product_id:

            product.update(
                updated_product.model_dump()
            )

            return product

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )
    
@app.delete("/products/{product_id}")
def delete_product(product_id: int):

    for index, product in enumerate(products):

        if product["id"] == product_id:

            products.pop(index)

            return {
                "message": "Product deleted successfully",
                "product_id": product_id
            }

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )
    
stock_movements = []

next_movement_id = 1 

@app.post(
    "/stock/movements",
    response_model=StockMovementResponse,
    status_code=201
)
def create_stock_movement(movement: StockMovementCreate):

    global next_movement_id

    product = next(
        (
            p for p in products
            if p["id"] == movement.product_id
        ),
        None
    )

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    previous_stock = product["quantity"]

    if movement.movement_type == "IN":

        current_stock = previous_stock + movement.quantity

    else:

        if movement.quantity > previous_stock:
            raise HTTPException(
                status_code=400,
                detail="Insufficient stock"
            )

        current_stock = previous_stock - movement.quantity

    product["quantity"] = current_stock

    transaction = {
        "id": next_movement_id,
        "product_id": movement.product_id,
        "product_name": product["name"],
        "movement_type": movement.movement_type,
        "quantity": movement.quantity,
        "reason": movement.reason,
        "previous_stock": previous_stock,
        "current_stock": current_stock,
        "created_at": datetime.now(timezone.utc)
    }

    stock_movements.append(transaction)

    next_movement_id += 1

    return transaction

@app.get(
    "/stock/movements",
    response_model=list[StockMovementResponse]
)
def get_stock_movements():

    return stock_movements[::-1]


@app.get(
    "/stock/movements/{product_id}",
    response_model=list[StockMovementResponse]
)
def get_product_movements(product_id: int):

    return [
        movement
        for movement in reversed(stock_movements)
        if movement["product_id"] == product_id
    ]

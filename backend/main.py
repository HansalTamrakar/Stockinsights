from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from backend.schemas import ProductCreate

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

# Temporary Data Storage

products = [
    {
        "id": 1,
        "name": "Rice",
        "category": "Grocery",
        "price": 60,
        "stock": 120
    },
    {
        "id": 2,
        "name": "Milk",
        "category": "Dairy",
        "price": 30,
        "stock": 40
    },
    {
        "id": 3,
        "name": "Bread",
        "category": "Bakery",
        "price": 45,
        "stock": 20
    }
]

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


@app.post("/products", status_code=201)
def create_product(product: ProductCreate):

    new_id = max(
        (p["id"] for p in products),
        default=0
    ) + 1

    new_product = {
        "id": new_id,
        **product.model_dump()
    }

    products.append(new_product)

    return {
        "message": "Product added successfully",
        "product": new_product
    }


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
        )
    }


# ==============================
# ANALYTICS ENDPOINTS
# ==============================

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
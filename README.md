StockSense — Inventory Management & Analytics
StockSense is a full-stack inventory management application designed to help businesses maintain product records, monitor stock levels and understand inventory performance through a centralized dashboard.

Project status: In development — Modules 0–2 covered; Module 3 in progress.
Table of Contents
- Business problem
- Features
- Technology stack
- Architecture
- Project structure
- Getting started
- API reference
- Data model
- Testing
- Roadmap
- Limitations
Business problem
Small businesses need a reliable way to track products, quantities and inventory value. Manual spreadsheets can make it difficult to identify low stock, maintain consistent records and obtain timely business insights.

StockSense aims to provide a single interface for product management and inventory analytics, while demonstrating a modular full-stack architecture that can later support persistent storage, transaction history and advanced reporting.
Features
Feature	Development status
FastAPI backend and REST API	Covered
React frontend with navigation	Covered
Product listing and creation	Covered
Inventory dashboard	Initial implementation covered; rendering needs verification
Product update and deletion APIs	Module 3 — implementation provided, testing pending
Edit form and delete confirmation	Planned
Stock status indicators and notifications	Planned
Stock movement history	Planned
Advanced inventory analytics	Planned
Authentication and persistent database	Planned


Technology stack
Layer	Technology	Purpose
Frontend	React, JavaScript	User interface and components
Frontend tooling	Vite	Development server and build tooling
Routing	React Router	Client-side page navigation
API client	Axios (intended service layer)	HTTP requests to backend
Backend	Python, FastAPI	REST API and business logic
Validation	Pydantic	Request schema validation
ASGI server	Uvicorn	Runs the FastAPI application
Storage	Python in-memory list	Temporary product storage
Development	VS Code, PowerShell, Git	Local development and version control


PostgreSQL or another persistent database may be introduced later. It is not required for the current in-memory implementation.
Architecture
```mermaid
flowchart TD
    U[User] --> R[React frontend]
    R --> D[Dashboard]
    R --> P[Products page]
    D --> H[HTTP API client]
    P --> H
    H --> F[FastAPI REST endpoints]
    F --> V[Pydantic validation and business logic]
    V --> S[(In-memory product list)]
    S --> F
    F -->|JSON response| H
    H --> R
```
The frontend and backend run as separate development processes. React sends HTTP requests to FastAPI, which validates inputs, performs product operations and returns JSON. The frontend uses the returned data to render product records and inventory summaries. Cross-origin requests require appropriate CORS configuration in the backend.
Project structure
The following is the intended working structure based on the modules covered. Exact filenames and optional components should be checked against the local repository.
StockSense/
├── backend/
│   ├── main.py                 # FastAPI application and endpoints
│   └── schemas.py              # Pydantic product schemas
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx     # Navigation
│   │   │   ├── Navbar.jsx      # Header
│   │   │   ├── ProductForm.jsx # Product form, if separated
│   │   │   └── ProductTable.jsx# Product table, if separated
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Products.jsx
│   │   ├── services/
│   │   │   └── productService.js # Intended API service layer
│   │   ├── App.jsx             # Routes and layout
│   │   └── main.jsx            # React entry point
│   ├── package.json
│   └── index.html
├── .gitignore
└── README.md
Getting started
Prerequisites
- Python 3.10 or newer (use the version compatible with your dependencies)
- Node.js and npm (use a version supported by the installed Vite release)
- Git and a code editor
1. Open the project
Clone your repository using its actual Git URL, or open the existing StockSense folder. Run the following commands from the project root in PowerShell.
2. Start the backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install fastapi "pydantic>=2,<3" "uvicorn[standard]"
python -m uvicorn backend.main:app --reload
If a virtual environment already exists, skip its creation. If the repository has a maintained requirements.txt, install dependencies from it instead using python -m pip install -r requirements.txt.
- Backend: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
3. Start the frontend
Open a second terminal from the project root:
cd frontend
npm install
npm run dev
Open the URL printed by Vite (typically http://localhost:5173). Keep both development servers running.
4. Verify connectivity
Ensure the frontend API base URL points to the running backend and that FastAPI CORS settings allow the actual frontend origin. If the page is blank, check the browser developer console and frontend terminal for errors, including duplicate imports in App.jsx.
API reference
Base URL: http://127.0.0.1:8000
Method	Endpoint	Purpose	Status
GET	/	Root endpoint	Expected existing
GET	/health	Health check	Expected existing
GET	/products	List products	Covered
POST	/products	Create product	Covered
GET	/products/{product_id}	Retrieve one product	Expected existing
GET	/inventory/summary	Inventory summary	Expected existing
PUT	/products/{product_id}	Replace editable product fields	Module 3, pending verification
DELETE	/products/{product_id}	Delete product	Module 3, pending verification


The live Swagger documentation is the source of truth for registered routes and response schemas.
Create or update a product
Example request body:
{
  "name": "Laptop",
  "category": "Electronics",
  "price": 48000,
  "stock": 35
}
Illustrative successful product response:
{
  "id": 1,
  "name": "Laptop",
  "category": "Electronics",
  "price": 48000,
  "stock": 35
}
Delete a product (Module 3)
DELETE /products/1

Expected response:
{
  "message": "Product deleted successfully",
  "product_id": 1
}
A missing product should return HTTP 404. Invalid request bodies should return HTTP 422 when rejected by Pydantic validation.
Data model
Field	Type	Description
id	Integer	Unique product identifier
name	String	Product name
category	String	Product category
price	Numeric	Unit price
stock	Integer	Available quantity


Product IDs should remain unique after deletion. Prices and stock quantities should be validated as non-negative. Exact validation constraints depend on the implemented schemas.
Inventory analytics
The intended dashboard metrics include:
Metric	Calculation
Total products	Number of product records
Total stock	Sum of product quantities
Inventory value	Sum of unit price × quantity across products
Low-stock products	Products below a configured stock threshold
Category distribution	Product count or stock grouped by category


Inventory value is not sales revenue. Low-stock thresholds and dashboard metric availability must be verified against the implementation.
Testing
Use Swagger UI for manual API testing and the React interface for integration testing.
- [ ] Start both development servers successfully.
- [ ] Retrieve the product list.
- [ ] Create a product and confirm it appears in the list.
- [ ] Update an existing product and verify its ID remains unchanged.
- [ ] Delete a test product and verify it disappears.
- [ ] Verify missing product IDs return 404 for update and deletion.
- [ ] Verify invalid input is rejected.
- [ ] Confirm dashboard values refresh after product changes.
- [ ] Confirm product IDs remain unique after deletion and creation.
These are verification steps, not claims that tests have passed.
Roadmap
Module	Scope	Status
0	Project setup and folder structure	Covered
1	Backend development and product APIs	Covered
2	React frontend and API integration	Covered
3	Advanced inventory management and CRUD	In progress
4	Stock movements and transaction history	Planned
5	Advanced analytics and dashboard	Planned
6	Search, filtering and pagination	Planned
7	Authentication and authorization	Planned
8	Testing, optimization and deployment	Planned


Module 3 next steps
Complete and test PUT and DELETE endpoints, connect the frontend API service, implement editing and deletion controls, add stock indicators and notifications, and verify the complete CRUD workflow.
Limitations
- In-memory storage is temporary; restarting the backend can reset product data.
- Persistent storage, transaction history, authentication and production deployment are not yet established.
- Generating IDs with len(products) + 1 can cause duplicate IDs after deletion; use a reliable identifier strategy.
- Dashboard rendering and Module 3 integration still require local verification.
- The current implementation is a learning and portfolio project, not a production-ready inventory system.
Version control
Keep source code and dependency manifests in Git. Exclude virtual environments, node_modules, Python caches, generated build outputs and secret environment files using .gitignore. Never commit credentials or API keys.
Project purpose
StockSense is being developed incrementally as a portfolio project to demonstrate REST API development, frontend integration, data validation, inventory management, business analytics and modular software engineering.

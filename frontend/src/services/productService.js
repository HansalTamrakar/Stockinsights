import api from "./api.js";

// Get all products
export async function getProducts() {
  const response = await api.get("/products");
  return response.data;
}

// Get a single product
export async function getProduct(id) {
  const response = await api.get(`/products/${id}`);
  return response.data;
}

// Create a new product
export async function createProduct(product) {
  const response = await api.post("/products", product);
  return response.data;
}

// Update an existing product
export async function updateProduct(id, product) {
  const response = await api.put(`/products/${id}`, product);
  return response.data;
}

// Delete a product
export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}

// Get inventory summary
export async function getInventorySummary() {
  const response = await api.get("/inventory/summary");
  return response.data;
}
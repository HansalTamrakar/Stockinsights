import api from "./api.js";

export async function getProducts() {
  const response = await api.get("/products");
  return response.data;
}

export async function createProduct(product) {
  const response = await api.post("/products", product);
  return response.data;
}
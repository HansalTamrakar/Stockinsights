export function formatProductId(id) {
  return `PRD-${String(id).padStart(4, "0")}`;
}

export function matchesProductSearch(product, query) {
  const search = query.trim().toLowerCase();
  return product.name.toLowerCase().includes(search) ||
    formatProductId(product.id).toLowerCase().includes(search) ||
    String(product.id).includes(search);
}

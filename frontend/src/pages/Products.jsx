import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import ProductForm from "../components/ProductForm";
import ProductTable from "../components/ProductTable";
import { matchesProductSearch } from "../data/productId";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from "../services/productService";


function Products() {

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const categories = [...new Set(products.map((product) => product.category))]
    .sort((a, b) => a.localeCompare(b));
  const visibleProducts = products.filter((product) =>
    (!category || product.category === category) && matchesProductSearch(product, search)
  );

  const [showForm, setShowForm] = useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);


  // Fetch all products

  const loadProducts = () =>
    getProducts()
      .then(setProducts)
      .catch(() => setError("Failed to load products"))
      .finally(() => setLoading(false));

  const reloadProducts = () => {
    setLoading(true);
    setError("");
    return loadProducts();
  };


  useEffect(() => {

    loadProducts();

  }, []);


  // Open Add Product form

  const handleAdd = () => {

    setSelectedProduct(null);

    setShowForm(true);
  };


  // Open Edit Product form

  const handleEdit = (product) => {

    setSelectedProduct(product);

    setShowForm(true);
  };


  // Create or Update product

  const handleSave = async (formData) => {

    if (!formData.name || !formData.category) {
      toast.error("Name and category are required");
      return;
    }

    try {

      setSaving(true);

      if (selectedProduct) {

        await updateProduct(
          selectedProduct.id,
          formData
        );

        toast.success(
          "Product updated successfully"
        );

      } else {

        await createProduct(formData);

        toast.success(
          "Product added successfully"
        );
      }

      setShowForm(false);

      setSelectedProduct(null);

      await reloadProducts();

    } catch (error) {

      const detail = error.response?.data?.detail;

      toast.error(
        typeof detail === "string"
          ? detail
          : "Failed to save product"
      );

    } finally {

      setSaving(false);

    }
  };


  // Open delete confirmation

  const handleDelete = (product) => {

    setDeleteTarget(product);
  };


  // Confirm product deletion

  const confirmDelete = async () => {

    if (!deleteTarget) return;

    try {

      setSaving(true);

      await deleteProduct(deleteTarget.id);

      toast.success(
        "Product deleted successfully"
      );

      setDeleteTarget(null);

      await reloadProducts();

    } catch {

      toast.error("Failed to delete product");

    } finally {

      setSaving(false);

    }
  };


  return (

    <div className="inventory-page">

      <div className="inventory-header">

        <div>

          <h1>Products</h1>

          <p>Manage your inventory</p>

        </div>

        <button
          className="inventory-btn primary-btn"
          onClick={handleAdd}
        >
          + Add Product
        </button>

      </div>


      {loading && (
        <p>Loading products...</p>
      )}


      {error && (

        <div className="inventory-error">

          <p>{error}</p>

          <button
            className="inventory-btn secondary-btn"
            onClick={reloadProducts}
          >
            Retry
          </button>

        </div>
      )}


      {!loading && !error && (

        <>
          <div className="inventory-filters">
            <label>
              Search by ID or name
              <input
                type="search"
                placeholder="PRD-0001 or Laptop"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              Category
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">All categories</option>
                {category && !categories.includes(category) && <option>{category}</option>}
                {categories.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <ProductTable
            products={visibleProducts}
            emptyMessage={products.length ? "No products match your filters." : undefined}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </>

      )}


      {showForm && (

        <ProductForm
          key={selectedProduct?.id ?? "new"}
          product={selectedProduct}
          onSubmit={handleSave}
          saving={saving}
          onClose={() => setShowForm(false)}
        />

      )}


      {deleteTarget && (

        <div className="inventory-modal-overlay">

          <div className="inventory-modal">

            <h2>Delete Product</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget.name}</strong>?
            </p>

            <div className="inventory-modal-actions">

              <button
                className="inventory-btn secondary-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="inventory-btn delete-btn"
                onClick={confirmDelete}
                disabled={saving}
              >
                {saving ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Products;

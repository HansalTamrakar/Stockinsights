import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";
import ProductTable from "../components/ProductTable";
import ProductForm from "../components/ProductForm";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError("Failed to load products.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div>
      <h1>Products</h1>
      <p>Manage your inventory products.</p>

      <div className="panel">
        <h3>Product Inventory</h3>

        {loading && <p>Loading products...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && <ProductTable products={products} />}
      </div>
      <div className="panel">
        <h3>Add New Product</h3>

        <ProductForm onProductAdded={loadProducts} />
      </div>
    </div>
  );
}

export default Products;

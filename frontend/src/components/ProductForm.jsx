import { useState } from "react";

function ProductForm({
  product,
  onSubmit,
  onClose,
  saving
}) {

  const [form, setForm] = useState({
    name: product?.name ?? "",
    category: product?.category ?? "",
    price: product?.price ?? "",
    stock: product?.stock ?? ""
  });

  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {

    event.preventDefault();

    onSubmit({
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock)
    });
  };

  return (
    <div className="inventory-modal-overlay">

      <div className="inventory-modal">

        <h2>
          {product ? "Edit Product" : "Add Product"}
        </h2>

        <form onSubmit={handleSubmit}>

          <label>Product Name</label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Category</label>

          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          />

          <label>Price</label>

          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />

          <label>Stock Quantity</label>

          <input
            type="number"
            name="stock"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            required
          />

          <div className="inventory-modal-actions">

            <button
              type="button"
              className="inventory-btn secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inventory-btn primary-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Product"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default ProductForm;
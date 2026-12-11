import { useState } from "react";
import { Plus, LoaderCircle } from "lucide-react";
import { createProduct } from "../services/productService.js";

const initialForm = {
  name: "",
  category: "",
  price: "",
  stock: ""
};

function ProductForm({ onProductAdded }) {

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const product = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock)
    };

    if (
      !product.name ||
      !product.category ||
      !Number.isFinite(product.price) ||
      product.price <= 0 ||
      form.stock === "" ||
      !Number.isInteger(product.stock) ||
      product.stock < 0
    ) {
      setError("Please enter valid product details.");
      return;
    }

    setSubmitting(true);

    try {

      await createProduct(product);

      setMessage("Product added successfully.");
      setForm(initialForm);

      onProductAdded();

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map(e => e.msg).join(", ")
          : detail || err.message
      );

    } finally {
      setSubmitting(false);
    }
  }

  const fields = [
    {
      name: "name",
      label: "Product Name",
      placeholder: "Enter product name",
      type: "text"
    },
    {
      name: "category",
      label: "Category",
      placeholder: "Enter category",
      type: "text"
    },
    {
      name: "price",
      label: "Price (₹)",
      placeholder: "0.00",
      type: "number",
      min: "0.01",
      step: "0.01"
    },
    {
      name: "stock",
      label: "Stock Quantity",
      placeholder: "0",
      type: "number",
      min: "0",
      step: "1"
    }
  ];

  return (

    <form onSubmit={handleSubmit} className="space-y-5">

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        {fields.map(field => (

          <div key={field.name}>

            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              {field.label}
            </label>

            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              min={field.min}
              step={field.step}
              value={form[field.name]}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

          </div>

        ))}

      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
      >

        {submitting
          ? <LoaderCircle size={18} className="animate-spin" />
          : <Plus size={18} />
        }

        {submitting ? "Adding Product..." : "Add Product"}

      </button>

      {message && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

    </form>
  );
}

export default ProductForm;
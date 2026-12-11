import { useState } from "react";
import { formatProductId } from "../data/productId";

const columns = [
  ["id", "ID"],
  ["name", "Product Name"],
  ["category", "Category"],
  ["price", "Price"],
  ["stock", "Stock"],
  ["status", "Status"],
];

function ProductTable({
  products,
  emptyMessage = "No products available",
  onEdit,
  onDelete
}) {
  const [sort, setSort] = useState({ column: "id", direction: "ascending" });

  const getStockStatus = (stock) => {

    if (stock === 0) {
      return {
        label: "Out of Stock",
        className: "stock-out"
      };
    }

    if (stock <= 10) {
      return {
        label: "Low Stock",
        className: "stock-low"
      };
    }

    return {
      label: "In Stock",
      className: "stock-available"
    };
  };

  const sortValue = (product) =>
    sort.column === "status" ? getStockStatus(product.stock).label : product[sort.column];

  const sortedProducts = [...products].sort((first, second) => {
    const a = sortValue(first);
    const b = sortValue(second);
    const comparison = typeof a === "number" ? a - b : a.localeCompare(b);
    return sort.direction === "ascending" ? comparison : -comparison;
  });

  const sortBy = (column) => {
    setSort((current) => ({
      column,
      direction: current.column === column && current.direction === "ascending"
        ? "descending"
        : "ascending",
    }));
  };

  return (

    <div className="inventory-table-container">

      <table className="inventory-table">

        <thead>
          <tr>
            {columns.map(([column, label]) => {
              const direction = sort.column === column ? sort.direction : undefined;
              return (
                <th key={column} scope="col" aria-sort={direction}>
                  <button type="button" className="inventory-sort" onClick={() => sortBy(column)}>
                    {label} <span aria-hidden="true">{direction === "ascending" ? "↑" : direction === "descending" ? "↓" : "↕"}</span>
                  </button>
                </th>
              );
            })}
            <th scope="col">Actions</th>
          </tr>
        </thead>

        <tbody>

          {products.length === 0 && (
            <tr>
              <td colSpan="7">
                {emptyMessage}
              </td>
            </tr>
          )}

          {sortedProducts.map((product) => {

            const status = getStockStatus(
              product.stock
            );

            return (

              <tr key={product.id}>

                <td className="inventory-product-id">{formatProductId(product.id)}</td>

                <td>{product.name}</td>

                <td>{product.category}</td>

                <td>
                  ₹{Number(product.price)
                    .toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </td>

                <td>{product.stock}</td>

                <td>
                  <span
                    className={`stock-badge ${status.className}`}
                  >
                    {status.label}
                  </span>
                </td>

                <td>

                  <div className="inventory-actions">

                    <button
                      className="inventory-btn edit-btn"
                      onClick={() => onEdit(product)}
                    >
                      Edit
                    </button>

                    <button
                      className="inventory-btn delete-btn"
                      onClick={() => onDelete(product)}
                    >
                      Delete
                    </button>

                  </div>

                </td>

              </tr>
            );
          })}

        </tbody>

      </table>

    </div>
  );
}

export default ProductTable;

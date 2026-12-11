import { Pencil, Package } from "lucide-react";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
});

function ProductTable({ products }) {
  if (products.length === 0) {
    return (
      <div className="py-12 text-center text-slate-500">
        No products available.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">

        <thead className="bg-slate-100 text-slate-600">
          <tr>
            <th className="p-4">ID</th>
            <th className="p-4">Product</th>
            <th className="p-4">Category</th>
            <th className="p-4">Price</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Stock Value</th>
            <th className="p-4">Status</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {products.map((product) => (
            <tr
              key={product.id}
              className="transition hover:bg-slate-50"
            >
              <td className="p-4 text-slate-500">
                #{product.id}
              </td>

              <td className="p-4">
                <div className="flex items-center gap-3">

                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <Package size={20} />
                  </div>

                  <span className="font-semibold">
                    {product.name}
                  </span>

                </div>
              </td>

              <td className="p-4">{product.category}</td>

              <td className="p-4">
                {currency.format(product.price)}
              </td>

              <td className="p-4">{product.stock}</td>

              <td className="p-4 font-medium">
                {currency.format(product.price * product.stock)}
              </td>

              <td className="p-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    product.stock === 0
                      ? "bg-red-100 text-red-700"
                      : product.stock <= 10
                      ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {product.stock === 0
                    ? "Out of stock"
                    : product.stock <= 10
                    ? "Low stock"
                    : "In stock"}
                </span>
              </td>

            </tr>
          ))}

        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
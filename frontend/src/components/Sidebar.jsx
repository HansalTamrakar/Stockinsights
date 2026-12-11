import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package } from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">

      <h2>StockSense</h2>

      <nav>
        <NavLink to="/" end>
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>

        <NavLink to="/products">
          <Package size={20} />
          Products
        </NavLink>
      </nav>

    </aside>
  );
}

export default Sidebar;
import {
  Layers3,
  CircleUserRound,
} from "lucide-react";

export default function Navbar() {
  return (
    <header className="bi-navbar">

      <div className="bi-navbar-title">
        <Layers3 size={20} />
        <span>StockSense Analytics Workspace</span>
      </div>

      <div className="bi-navbar-right">

        <div className="bi-system-status">
          <span className="bi-status-dot" />
          Demo workspace
        </div>

        <div className="bi-user">
          <CircleUserRound size={30} />

          <div>
            <strong>Administrator</strong>
            <span>Local workspace</span>
          </div>
        </div>

      </div>

    </header>
  );
}
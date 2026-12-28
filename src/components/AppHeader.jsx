import { Menu, ChevronDown, UserRound } from "lucide-react";
import "./AppHeader.css";

function AppHeader({ title, onMenuClick }) {
  return (
    <header className="app-header">

      {/* Mobile menu */}
      <button
        className="header-menu-button"
        onClick={onMenuClick}
        aria-label="Buka menu navigasi"
      >
        <Menu size={22} />
      </button>

      {/* Page title */}
      <div className="header-page-title">
        <h1>{title}</h1>
      </div>

      {/* Account information */}
      <div className="header-account">
        <div className="header-account-avatar">
          <UserRound size={19} />
        </div>

        <div className="header-account-info">
          <p>Super Admin</p>
          <span>admin@ptams.co.id</span>
        </div>

        <ChevronDown size={16} className="header-chevron" />
      </div>

    </header>
  );
}

export default AppHeader;
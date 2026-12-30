
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  ChevronDown,
  UserRound,
  LogOut,
} from "lucide-react";
import "./AppHeader.css";

function AppHeader({ title, onMenuClick }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  // Tutup dropdown ketika klik di luar area akun
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin logout dari aplikasi AMS?"
    );

    if (!confirmed) return;

    // Hapus data sesi login yang umum digunakan
    const sessionKeys = [
      "token",
      "accessToken",
      "authToken",
      "user",
      "currentUser",
      "isLoggedIn",
    ];

    sessionKeys.forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    // Kembali ke halaman login
    window.location.replace("/login");
  };

  return (
    <header className="app-header">
      {/* Mobile menu */}
      <button
        type="button"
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
      <div className="header-account-wrapper" ref={accountRef}>
        <button
          type="button"
          className={`header-account ${
            accountOpen ? "account-active" : ""
          }`}
          onClick={() => setAccountOpen((prev) => !prev)}
          aria-expanded={accountOpen}
          aria-label="Menu akun Super Admin"
        >
          <div className="header-account-avatar">
            <UserRound size={19} />
          </div>

          <div className="header-account-info">
            <p>Super Admin</p>
            <span>admin@ptams.co.id</span>
          </div>

          <ChevronDown
            size={16}
            className={`header-chevron ${
              accountOpen ? "header-chevron-open" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {accountOpen && (
          <div className="header-account-dropdown">
            <div className="header-dropdown-info">
              <div className="header-dropdown-avatar">
                <UserRound size={20} />
              </div>

              <div>
                <strong>Super Admin</strong>
                <span>admin@ptams.co.id</span>
              </div>
            </div>

            <div className="header-dropdown-divider" />

            <button
              type="button"
              className="header-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default AppHeader;

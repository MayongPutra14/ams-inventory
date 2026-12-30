
import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import logo from "../../assets/images/ams-logo.webp";

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();

    if (loading) return;

    setEmailError("");
    setPasswordError("");
    setError(false);
    setSuccess(false);

    let valid = true;

    const normalizedEmail = email.trim().toLowerCase();

    // Validasi email
    if (!normalizedEmail) {
      setEmailError("Email wajib diisi.");
      valid = false;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setEmailError("Format alamat email tidak valid.");
      valid = false;
    }

    // Validasi password
    if (!password.trim()) {
      setPasswordError("Password wajib diisi.");
      valid = false;
    }

    if (!valid) return;

    setLoading(true);

    // Simulasi autentikasi frontend
    setTimeout(() => {
      const isAuthenticated =
        normalizedEmail === "admin@ptams.co.id" &&
        password.trim() !== "";

      setLoading(false);

      if (isAuthenticated) {
        setSuccess(true);

        // Otomatis masuk Dashboard
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess({
              email: normalizedEmail,
              remember,
            });
          }
        }, 800);
      } else {
        setError(true);
      }
    }, 600);
  };

  return (
    <div className="login-page">
      {/* Background decoration */}
      <div className="login-decoration">
        <div className="decoration-circle top-circle" />
        <div className="decoration-square top-square" />
        <div className="decoration-circle bottom-circle" />
        <div className="decoration-square bottom-square" />
      </div>

      {/* Login content */}
      <main className="login-main">
        <div className="login-container">
          {/* Company logo */}
          <header className="login-brand">
            <div className="login-logo">
              <img src={logo} alt="Logo PT AMS" />
            </div>

            <h2>PT Alfiyasatama Makmur Sejati</h2>

            <p>Sistem Informasi Manajemen Operasional</p>
          </header>

          {/* Login card */}
          <section className="login-card">
            <div className="login-heading">
              <h1>Selamat Datang</h1>
              <p>
                Silakan masuk untuk mengakses sistem manajemen
                operasional PT AMS.
              </p>
            </div>

            {/* Error notification */}
            {error && (
              <div className="login-alert error-alert" role="alert">
                <AlertCircle size={18} />
                <span>
                  Email atau password yang Anda masukkan tidak sesuai.
                  Silakan periksa kembali.
                </span>
              </div>
            )}

            {/* Success notification */}
            {success && (
              <div className="login-alert success-alert" role="status">
                <div className="success-message">
                  <CheckCircle2 size={18} />
                  <span>
                    Autentikasi berhasil. Mengarahkan ke Dashboard...
                  </span>
                </div>
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleLogin} noValidate>
              {/* Email */}
              <div className="login-field">
                <label htmlFor="email">Email</label>

                <div
                  className={`login-input ${
                    emailError ? "input-error" : ""
                  }`}
                >
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    placeholder="Masukkan alamat email"
                    value={email}
                    disabled={loading || success}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError("");
                      setError(false);
                      setSuccess(false);
                    }}
                  />
                </div>

                {emailError && (
                  <span className="field-error">{emailError}</span>
                )}
              </div>

              {/* Password */}
              <div className="login-field">
                <label htmlFor="password">Password</label>

                <div
                  className={`login-input ${
                    passwordError ? "input-error" : ""
                  }`}
                >
                  <Lock size={18} />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password"
                    value={password}
                    disabled={loading || success}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError("");
                      setError(false);
                      setSuccess(false);
                    }}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    disabled={loading || success}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {passwordError && (
                  <span className="field-error">{passwordError}</span>
                )}
              </div>

              {/* Remember me */}
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={remember}
                  disabled={loading || success}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Ingat saya</span>
              </label>

              {/* Submit button */}
              <button
                type="submit"
                className="login-button"
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin" size={18} />
                    Memproses...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 size={18} />
                    Berhasil
                  </>
                ) : (
                  "Masuk"
                )}
              </button>
            </form>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="login-footer">
        © 2026 PT Alfiyasatama Makmur Sejati. All rights reserved.
      </footer>
    </div>
  );
}

export default Login;

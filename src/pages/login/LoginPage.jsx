import { useAuth } from "@/context/AuthContext";
import logo from "@/assets/images/ams-logo.webp";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoginForm } from "./LoginForm";

/**
 * Login page matching docs/01login/pt_ams_login.html: dark gradient brand
 * backdrop, centered composition, dark login card.
 * Session restoration is handled by PublicRoute; this page also covers the
 * bootstrap-failure case with the shared ErrorState.
 */
export function LoginPage() {
  const { isLoading, authError, token, user, retryRestore } = useAuth();
  const bootstrapFailed = Boolean(authError && token && !user);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-br from-brand-black via-text-primary to-brand-black text-white">
      {/* Subtle branded geometric accents (sm and up, per mockup) */}
      <div
        className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block"
        aria-hidden="true"
      >
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full border border-primary/25 bg-primary/10" />
        <div className="absolute top-12 right-16 h-48 w-48 rotate-12 rounded-2xl border border-primary/20" />
        <div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-full border border-primary/25 bg-primary/10" />
        <div className="absolute bottom-16 left-20 h-24 w-24 -rotate-12 rounded-xl border border-brand-coral/25" />
      </div>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        <div className="flex w-full max-w-md flex-col items-center gap-6">
          {/* Brand */}
          <header className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-white/20 bg-brand-black p-2 shadow-sm">
              <img
                src={logo}
                alt="Logo PT AMS"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xl font-semibold tracking-tight text-white">
                PT Alfiya Satama Makmur Sejati
              </p>
              <p className="text-xs text-white/75">
                Sistem Informasi Manajemen Operasional
              </p>
            </div>
          </header>

          {/* Login card */}
          <section
            aria-labelledby="login-title"
            className="flex w-full flex-col gap-6 rounded-lg border border-white/15 bg-text-primary/90 p-6 text-white shadow-lg sm:p-8"
          >
            <div className="flex flex-col gap-1">
              <h1
                id="login-title"
                className="text-[28px] leading-tight font-semibold text-white"
              >
                Selamat Datang
              </h1>
              <p className="text-base text-pretty text-white/75">
                Silakan masuk untuk mengakses sistem manajemen operasional PT
                AMS.
              </p>
            </div>

            {isLoading ? (
              <div role="status" aria-label="Memuat sesi" className="space-y-4">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : bootstrapFailed ? (
              <div className="rounded-md bg-card p-4 text-card-foreground">
                <ErrorState
                  title="Sesi tidak dapat dipulihkan"
                  message={
                    authError.message ?? "Terjadi kesalahan. Silakan coba lagi."
                  }
                  onRetry={retryRestore}
                />
              </div>
            ) : (
              <LoginForm />
            )}
          </section>
        </div>
      </main>

      <footer className="relative z-10 px-4 py-4 text-center">
        <p className="text-xs text-white/70">
          © 2026 PT Alfiya Satama Makmur Sejati. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default LoginPage;

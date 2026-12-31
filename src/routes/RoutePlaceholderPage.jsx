import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeading } from "@/layout/PageHeading";

/**
 * Route-level placeholder registered by the routing-first skeleton (0.6).
 * `pending`: no HTML mockup yet. Available-mockup features show this until
 * their feature phase implements the real page; no layout is invented here.
 */
export function RoutePlaceholderPage({ title, description, pending = false }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <PageHeading title={title} description={description} />
      <div className="rounded-lg border border-border bg-card shadow-card">
        <EmptyState
          title={pending ? "Mockup belum tersedia" : "Halaman belum diimplementasikan"}
          description={
            pending
              ? "Halaman ini menunggu mockup HTML sebelum UI dibuat. Rute dan pemetaan layanan sudah disiapkan."
              : "Rute sudah terdaftar. Halaman produksi akan dibuat pada fase fitur terkait."
          }
          action={
            <Button variant="outline" size="sm" onClick={() => navigate("/dashboard")}>
              Ke Dashboard
            </Button>
          }
        />
      </div>
    </div>
  );
}

/** App-level not-found state. */
export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <PageHeading title="Halaman tidak ditemukan" description="Alamat yang Anda buka tidak tersedia." />
      <div className="rounded-lg border border-border bg-card shadow-card">
        <EmptyState
          title="404 — Halaman tidak ditemukan"
          description="Periksa kembali alamat halaman, atau kembali ke Dashboard."
          action={
            <Button variant="primary" size="sm" onClick={() => navigate("/dashboard")}>
              Ke Dashboard
            </Button>
          }
        />
      </div>
    </div>
  );
}

export default RoutePlaceholderPage;

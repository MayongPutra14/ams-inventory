import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { PageHeading } from "@/layout/PageHeading";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Toast } from "@/components/ui/Toast";
import { IconChevronLeft } from "@/components/icons";
import { EmployeeDetailContent } from "./EmployeeDetailDialog";
import { EmployeeFormDialog } from "./EmployeeFormDialog";
import { EmployeeDeactivateDialog } from "./EmployeeDeactivateDialog";

/** Route page for /employees/:id reusing the detail dialog content. */
export function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reloadKey, setReloadKey] = useState(0);
  const [editEmployee, setEditEmployee] = useState(null);
  const [deactivateEmployee, setDeactivateEmployee] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleSaved = useCallback((_employee, message) => {
    setReloadKey((key) => key + 1);
    setFeedback(message || "Perubahan data karyawan berhasil disimpan.");
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="self-start px-2"
          onClick={() => navigate("/employees")}
        >
          <IconChevronLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Data Karyawan
        </Button>
        <PageHeading
          title="Detail Karyawan"
          description="Informasi karyawan beserta riwayat absensi dan produksi."
        />
      </div>

      {feedback ? (
        <Toast
          variant="success"
          title="Berhasil"
          message={feedback}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Card>
        <CardContent className="pt-6">
          <EmployeeDetailContent
            employeeId={id}
            reloadKey={reloadKey}
            onEdit={setEditEmployee}
            onDeactivate={setDeactivateEmployee}
          />
        </CardContent>
      </Card>

      <EmployeeFormDialog
        open={Boolean(editEmployee)}
        onOpenChange={(next) => {
          if (!next) setEditEmployee(null);
        }}
        employee={editEmployee}
        onSaved={handleSaved}
      />

      <EmployeeDeactivateDialog
        employee={deactivateEmployee}
        onOpenChange={setDeactivateEmployee}
        onDeactivated={handleSaved}
      />
    </div>
  );
}

export default EmployeeDetailPage;

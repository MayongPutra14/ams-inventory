import { PageHeading } from "@/layout/PageHeading";
import { Card, CardContent } from "@/components/ui/Card";
import { AttendanceTable } from "./AttendanceTable";
import { getTodayAttendanceDate, periodLabel } from "./attendanceUtils";

/**
 * Attendance shell registered in sub-phase 3.1. The daily sheet and
 * summaries are implemented in sub-phase 3.4 (no sheet fetching here yet).
 */
export function AttendancePage() {
  const today = getTodayAttendanceDate();

  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        title="Absensi Harian"
        description="Catat dan kelola kehadiran karyawan PT AMS."
      />
      <p className="text-sm text-muted-foreground">
        Periode: {periodLabel("daily")} · Tanggal: {today}
      </p>
      <Card>
        <CardContent className="pt-6">
          <AttendanceTable items={[]} />
        </CardContent>
      </Card>
    </div>
  );
}

export default AttendancePage;

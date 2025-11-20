import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { REPAIR_REPORTS, CLASSROOMS } from '@/lib/data';
import { ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { RepairReport } from '@/lib/definitions';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

const getReportStatus = (report: RepairReport): { status: 'Pendiente' | 'Completado' | 'En Progreso', color: 'destructive' | 'secondary' | 'default' } => {
    const statuses = report.items.map(i => i.status);
    if (statuses.every(s => s === 'Reparado')) return { status: 'Completado', color: 'secondary' };
    if (statuses.some(s => s === 'Reparado' || s === 'No Resuelto')) return { status: 'En Progreso', color: 'default' };
    return { status: 'Pendiente', color: 'destructive' };
}

export default function TechnicianDashboard() {
  const pendingReports = REPAIR_REPORTS.filter(r => getReportStatus(r).status !== 'Completado');

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Técnico</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Reportes de Reparación Asignados</CardTitle>
          <CardDescription>Estos son los reportes que requieren su intervención.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {pendingReports.length > 0 ? pendingReports.map((report) => {
            const classroom = CLASSROOMS.find(c => c.id === report.classroomId);
            const { status, color } = getReportStatus(report);
            return (
              <Card key={report.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className='flex-1'>
                  <div className="flex items-center gap-4">
                    <h3 className="font-semibold">{classroom?.name || 'Aula Desconocida'}</h3>
                    <Badge variant={color}>{status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Clock className="h-4 w-4" />
                    Reportado hace {formatDistanceToNow(new Date(report.createdAt), { locale: es })}
                  </p>
                </div>
                <Link href={`/reports/${report.id}`} passHref>
                  <Button variant="secondary">
                    Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </Card>
            );
          }) : (
            <div className="text-center py-10 border-2 border-dashed rounded-lg bg-card">
                <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" />
                <h3 className="mt-2 text-lg font-medium font-headline">No hay reportes pendientes</h3>
                <p className="mt-1 text-sm text-muted-foreground">¡Buen trabajo!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

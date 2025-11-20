"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { ReporteReparacion, Aula } from '@/lib/definitions';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

const getReportStatus = (report: ReporteReparacion): { status: 'Pendiente' | 'Completado' | 'En Progreso', color: 'destructive' | 'secondary' | 'default' } => {
    if (report.estado === 'Reparado') return { status: 'Completado', color: 'secondary' };
    if (report.estado === 'No resuelto') return { status: 'Pendiente', color: 'destructive' };
    return { status: 'En Progreso', color: 'default' };
}

export default function TechnicianDashboard() {
  const firestore = useFirestore();

  const pendingReportsQuery = useMemoFirebase(
      () => firestore ? query(collection(firestore, 'reportes_reparacion'), where('estado', '==', 'No resuelto')) : null,
      [firestore]
  );
  const { data: pendingReports } = useCollection<ReporteReparacion>(pendingReportsQuery);

  const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
  const { data: classrooms } = useCollection<Aula>(aulasQuery);

  const getReportWithClassroom = () => {
    if (!pendingReports || !classrooms) {
        return [];
    }

    return pendingReports.map(report => {
        // This is a placeholder for finding the classroom ID from the report.
        // The current data model for ReporteReparacion doesn't directly link to an Aula.
        // We'd need to traverse up through RevisionAula and AsignacionFormularioAula to get aulaId.
        // For now, we'll simulate finding it.
        const classroom = classrooms.find(c => c.id === 'class-101'); // Example, replace with real logic
        return { ...report, classroom };
    });
  }

  const reportsWithClassroom = getReportWithClassroom();


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Técnico</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Reportes de Reparación Asignados</CardTitle>
          <CardDescription>Estos son los reportes que requieren su intervención.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {reportsWithClassroom && reportsWithClassroom.length > 0 ? reportsWithClassroom.map((report) => {
            const { status, color } = getReportStatus(report);
            const fechaGeneracion = report.fechaGeneracion ? new Date(report.fechaGeneracion) : new Date();
            return (
              <Card key={report.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className='flex-1'>
                  <div className="flex items-center gap-4">
                    <h3 className="font-semibold">{report.classroom?.nombre || 'Aula Desconocida'}</h3>
                    <Badge variant={color}>{status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Clock className="h-4 w-4" />
                    Reportado hace {formatDistanceToNow(fechaGeneracion, { locale: es })}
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

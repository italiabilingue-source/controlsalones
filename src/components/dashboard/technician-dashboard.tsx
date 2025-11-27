"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, CheckCircle2, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { ReporteReparacion } from '@/lib/definitions';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '../ui/skeleton';
import { useMemo } from 'react';


export default function TechnicianDashboard() {
  const firestore = useFirestore();

  const pendingReportsQuery = useMemo(
      () => firestore ? query(collection(firestore, 'reportes_reparacion'), where('estado', '==', 'No resuelto')) : null,
      [firestore]
  );
  const { data: pendingReports, isLoading } = useCollection<ReporteReparacion>(pendingReportsQuery);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Técnico</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Reportes de Reparación Asignados</CardTitle>
          <CardDescription>Estos son los reportes que requieren su intervención.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {isLoading ? (
             Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-4 flex items-center justify-between">
                    <div className='flex-1'>
                        <Skeleton className="h-5 w-32 mb-2" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </Card>
             ))
          ) : pendingReports && pendingReports.length > 0 ? (
            pendingReports.map((report) => {
                const fechaGeneracion = report.fechaGeneracion ? new Date(report.fechaGeneracion) : new Date();
                return (
                <Card key={report.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className='flex-1'>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                            <Wrench className="h-4 w-4 text-muted-foreground" />
                            <h3 className="font-semibold">{report.itemNombre}</h3>
                        </div>
                        <Badge variant={'destructive'}>Pendiente</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                        <Clock className="h-4 w-4" />
                        En {report.aulaNombre}, reportado hace {formatDistanceToNow(fechaGeneracion, { locale: es })}
                    </p>
                    </div>
                    <Link href={`/reports`} passHref>
                        <Button variant="secondary">
                            Gestionar Reportes <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </Card>
                );
            })
          ) : (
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
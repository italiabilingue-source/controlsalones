"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, School, Wrench, ArrowRight, History, ClipboardList, BookCheck } from 'lucide-react';
import { useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { collection, query, where } from 'firebase/firestore';

export default function AdminDashboard() {
  const firestore = useFirestore();

  const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
  const { data: classrooms } = useCollection(aulasQuery);

  const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
  const { data: formTemplates } = useCollection(formulariosQuery);
  
  const reportesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'reportes_reparacion'), 
      where('estado', '==', 'No resuelto')
    );
  }, [firestore]);
  const { data: pendingReports } = useCollection(reportesQuery);
  
  const classroomCount = classrooms?.length ?? 0;
  const formCount = formTemplates?.length ?? 0;
  const pendingReportsCount = pendingReports?.length ?? 0;


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Administrador</h1>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reportes Pendientes</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReportsCount}</div>
            <p className="text-xs text-muted-foreground">Reportes que necesitan atención</p>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aulas Registradas</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classroomCount}</div>
            <p className="text-xs text-muted-foreground">Total de aulas en el sistema</p>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Formularios Activos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formCount}</div>
            <p className="text-xs text-muted-foreground">Formularios de revisión disponibles</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Accesos Rápidos</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          <Link href="/admin/reviews" passHref>
            <Button variant="outline" className="w-full justify-between h-12 text-base">
              Historial de Revisiones <History className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/classrooms" passHref>
            <Button variant="outline" className="w-full justify-between h-12 text-base">
              Gestionar Aulas <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/forms" passHref>
            <Button variant="outline" className="w-full justify-between h-12 text-base">
              Configurar Formularios <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/admin/tasks" passHref>
            <Button variant="outline" className="w-full justify-between h-12 text-base">
              Gestionar Tareas Diarias <ClipboardList className="h-4 w-4" />
            </Button>
          </Link>
           <Link href="/admin/tasks-log" passHref>
            <Button variant="outline" className="w-full justify-between h-12 text-base">
              Historial de Tareas <BookCheck className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

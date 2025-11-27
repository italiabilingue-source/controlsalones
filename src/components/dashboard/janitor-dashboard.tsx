"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileWarning, School } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Aula, Formulario, AsignacionFormularioAula } from '@/lib/definitions';
import { Skeleton } from '../ui/skeleton';
import { useMemo } from 'react';
import DailyTasks from '@/components/tasks/daily-tasks';

export default function JanitorDashboard() {
  const firestore = useFirestore();

  const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
  const { data: classrooms, isLoading: isLoadingClassrooms } = useCollection<Aula>(aulasQuery);

  const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
  const { data: formTemplates, isLoading: isLoadingForms } = useCollection<Formulario>(formulariosQuery);
  
  const asignacionesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'asignaciones_formulario_aula') : null, [firestore]);
  const { data: assignments, isLoading: isLoadingAssignments } = useCollection<AsignacionFormularioAula>(asignacionesQuery);

  const isLoading = isLoadingClassrooms || isLoadingForms || isLoadingAssignments;

  const classroomAssignments = useMemo(() => {
    if (!assignments) return {};
    return assignments.reduce((acc, assign) => {
        acc[assign.aulaId] = assign.formularioId;
        return acc;
    }, {} as Record<string, string>);
  }, [assignments]);


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Ordenanza</h1>
        <p className="text-muted-foreground">Realiza las revisiones de aulas y completa las tareas diarias.</p>
      </div>

      <DailyTasks />

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Aulas para Revisar</CardTitle>
          <CardDescription>Seleccione un aula para completar el formulario de revisión.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <Skeleton className="h-6 w-24 mb-2" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="h-10 w-full sm:w-28" />
              </Card>
            ))
          ) : classrooms && classrooms.length > 0 ? (
            classrooms.map((classroom) => {
              const assignedFormId = classroomAssignments[classroom.id];
              const form = formTemplates?.find(f => f.id === assignedFormId);
              return (
                <Card key={classroom.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center gap-4 flex-1">
                    <School className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold">{classroom.nombre}</h3>
                      {form ? (
                        <p className="text-sm text-muted-foreground">Formulario: {form.nombre}</p>
                      ) : (
                        <p className="text-sm text-amber-600 dark:text-amber-500 flex items-center gap-2">
                          <FileWarning className="h-4 w-4" /> Sin formulario asignado
                        </p>
                      )}
                    </div>
                  </div>
                  <Link href={`/checklist/${classroom.id}`} passHref className='w-full sm:w-auto'>
                    <Button variant="secondary" disabled={!form} className="w-full sm:w-auto">
                      Revisar <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </Card>
              );
            })
          ) : (
             <p className="text-center text-muted-foreground py-8">No hay aulas registradas.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

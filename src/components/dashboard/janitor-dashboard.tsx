"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileWarning, School } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Aula, Formulario } from '@/lib/definitions';
import { Skeleton } from '../ui/skeleton';

export default function JanitorDashboard() {
  const firestore = useFirestore();

  const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
  const { data: classrooms, isLoading: isLoadingClassrooms } = useCollection<Aula>(aulasQuery);

  const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
  const { data: formTemplates, isLoading: isLoadingForms } = useCollection<Formulario>(formulariosQuery);

  const isLoading = isLoadingClassrooms || isLoadingForms;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Ordenanza</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Aulas para Revisar</CardTitle>
          <CardDescription>Seleccione un aula para completar el formulario de revisión.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-4 flex items-center justify-between">
                <div>
                  <Skeleton className="h-6 w-24 mb-2" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="h-10 w-28" />
              </Card>
            ))
          ) : classrooms && classrooms.length > 0 ? (
            classrooms.map((classroom) => {
              const form = formTemplates?.find(f => f.id === classroom.formularioId);
              return (
                <Card key={classroom.id} className="p-4 flex items-center justify-between transition-shadow hover:shadow-md">
                  <div className="flex items-center gap-4">
                    <School className="h-5 w-5 text-muted-foreground" />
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
                  <Link href={`/checklist/${classroom.id}`} passHref>
                    <Button variant="secondary" disabled={!form}>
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

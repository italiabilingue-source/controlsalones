import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CLASSROOMS, FORM_TEMPLATES } from '@/lib/data';
import { ArrowRight, FileWarning } from 'lucide-react';

export default function JanitorDashboard() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline tracking-tight">Panel de Ordenanza</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Aulas para Revisar</CardTitle>
          <CardDescription>Seleccione un aula para completar el formulario de revisión.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {CLASSROOMS.map((classroom) => {
            const form = FORM_TEMPLATES.find(f => f.id === classroom.assignedFormId);
            return (
              <Card key={classroom.id} className="p-4 flex items-center justify-between transition-shadow hover:shadow-md">
                <div>
                  <h3 className="font-semibold">{classroom.name}</h3>
                  {form ? (
                    <p className="text-sm text-muted-foreground">Formulario: {form.name}</p>
                  ) : (
                    <p className="text-sm text-amber-600 dark:text-amber-500 flex items-center gap-2"><FileWarning className="h-4 w-4" /> Sin formulario asignado</p>
                  )}
                </div>
                <Link href={`/checklist/${classroom.id}`} passHref>
                  <Button variant="secondary" disabled={!form}>
                    Revisar <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

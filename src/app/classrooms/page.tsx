"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Aula, Formulario } from "@/lib/definitions";
import { Building } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";


function ClassroomsPageContent() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
    const { data: classrooms, isLoading: isLoadingClassrooms } = useCollection<Aula>(aulasQuery);

    const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
    const { data: formTemplates, isLoading: isLoadingForms } = useCollection<Formulario>(formulariosQuery);

    const isLoading = isLoadingClassrooms || isLoadingForms;

    const handleFormAssignment = (classroomId: string, formId: string) => {
        if (!firestore) return;
        const classroomRef = doc(firestore, "aulas", classroomId);
        const newFormularioId = formId === 'none' ? null : formId;

        updateDocumentNonBlocking(classroomRef, { formularioId: newFormularioId });

        toast({
            title: "Asignación actualizada",
            description: `El formulario para el aula ha sido actualizado.`,
        });
    };


    return (
        <div className="space-y-8 container mx-auto py-8">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Aulas</h1>
                <p className="text-muted-foreground">Asignar formularios de revisión a cada aula.</p>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Asignación de Formularios</CardTitle>
                    <CardDescription>Selecciona qué formulario de revisión corresponde a cada aula.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Aula</TableHead>
                                    <TableHead>Formulario Asignado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                                            <TableCell><Skeleton className="h-10 w-full max-w-sm" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : classrooms && classrooms.length > 0 ? (
                                    classrooms.map((classroom) => (
                                    <TableRow key={classroom.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <Building className="h-4 w-4 text-muted-foreground" />
                                                <span>{classroom.nombre}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select 
                                                defaultValue={classroom.formularioId || 'none'}
                                                onValueChange={(value) => handleFormAssignment(classroom.id, value)}
                                                disabled={!formTemplates}
                                            >
                                                <SelectTrigger className="w-full max-w-sm">
                                                    <SelectValue placeholder="Seleccionar formulario" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Ninguno</SelectItem>
                                                    {formTemplates?.map(template => (
                                                        <SelectItem key={template.id} value={template.id}>{template.nombre}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    </TableRow>
                                ))) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center">
                                            No hay aulas registradas.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function ClassroomsPage() {
    return (
        <RouteGuard allowedRoles={['admin']}>
            <ClassroomsPageContent />
        </RouteGuard>
    )
}

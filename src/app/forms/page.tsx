"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Edit, Trash2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { useFirestore } from "@/firebase/provider";
import type { Formulario } from "@/lib/definitions";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

function FormsPageContent() {
    const firestore = useFirestore();
    const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
    const { data: formTemplates, isLoading } = useCollection<Formulario>(formulariosQuery);

    return (
        <div className="space-y-8 container mx-auto py-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">Formularios</h1>
                    <p className="text-muted-foreground">Crear, editar y borrar formularios de revisión.</p>
                </div>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nuevo Formulario
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Formularios Existentes</CardTitle>
                    <CardDescription>Estos son las plantillas de formularios que los ordenanzas usarán para las revisiones.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre del Formulario</TableHead>
                                <TableHead>Nº de Ítems</TableHead>
                                <TableHead className="text-right w-[120px]">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : formTemplates && formTemplates.length > 0 ? (
                                formTemplates.map((template) => (
                                <TableRow key={template.id} className="hover:bg-muted/50">
                                    <TableCell className="font-medium">{template.nombre}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{template.items?.length || 0} ítems</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" aria-label="Editar">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Eliminar">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No se encontraron formularios.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function FormsPage() {
    return (
        <RouteGuard allowedRoles={['admin']}>
            <FormsPageContent />
        </RouteGuard>
    )
}

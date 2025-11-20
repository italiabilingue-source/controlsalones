"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FORM_TEMPLATES } from "@/lib/data";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { getItemIcon } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";

function FormsPageContent() {
    return (
        <div className="space-y-8 container mx-auto">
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
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[300px]">Nombre del Formulario</TableHead>
                                <TableHead>Ítems</TableHead>
                                <TableHead className="text-right w-[120px]">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {FORM_TEMPLATES.map((template) => {
                                return (
                                <TableRow key={template.id}>
                                    <TableCell className="font-medium">{template.name}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-2">
                                            {template.items.map(item => {
                                                const Icon = getItemIcon(item.icon);
                                                return (
                                                    <Badge variant="secondary" key={item.id} className="flex items-center gap-1.5">
                                                        <Icon className="h-3 w-3" />
                                                        {item.label}
                                                    </Badge>
                                                )
                                            })}
                                        </div>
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
                            )})}
                        </TableBody>
                    </Table>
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

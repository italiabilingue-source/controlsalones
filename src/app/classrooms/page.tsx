"use client";

import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CLASSROOMS, FORM_TEMPLATES } from "@/lib/data";
import { Building } from "lucide-react";

function ClassroomsPageContent() {
    return (
        <div className="space-y-8 container mx-auto">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Aulas</h1>
                <p className="text-muted-foreground">Asignar formularios de revisión a cada aula.</p>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Asignación de Formularios</CardTitle>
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
                                {CLASSROOMS.map((classroom) => (
                                    <TableRow key={classroom.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <Building className="h-4 w-4 text-muted-foreground" />
                                                <span>{classroom.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select defaultValue={classroom.assignedFormId || 'none'}>
                                                <SelectTrigger className="w-full max-w-sm">
                                                    <SelectValue placeholder="Seleccionar formulario" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Ninguno</SelectItem>
                                                    {FORM_TEMPLATES.map(template => (
                                                        <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                    </TableRow>
                                ))}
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

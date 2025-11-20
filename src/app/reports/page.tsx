"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, updateDoc } from "firebase/firestore";
import type { ReporteReparacion } from "@/lib/definitions";
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Wrench, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function ReportsList({ reports, isLoading, onUpdateStatus }: { reports: ReporteReparacion[] | null, isLoading: boolean, onUpdateStatus: (id: string, status: 'Reparado' | 'No resuelto') => void }) {
    if (isLoading) {
        return (
             <div className="border rounded-lg overflow-hidden">
                <Table className="hidden md:table">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Aula</TableHead>
                            <TableHead>Ítem</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
                 <div className="md:hidden p-4 space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                    ))}
                </div>
            </div>
        );
    }
    
    if (!reports || reports.length === 0) {
        return (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
                <Wrench className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-medium">No hay reportes aquí</h3>
                <p className="mt-1 text-sm text-muted-foreground">No se encontraron reportes que coincidan con este filtro.</p>
            </div>
        )
    }

    return (
        <>
        <div className="border rounded-lg overflow-hidden hidden md:block">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Aula</TableHead>
                        <TableHead>Ítem a reparar</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Reportado</TableHead>
                        <TableHead className="text-right">Acción</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reports.map((report) => (
                        <TableRow key={report.id}>
                            <TableCell className="font-medium">{report.aulaNombre}</TableCell>
                            <TableCell>
                                <div>{report.itemNombre}</div>
                                {report.observaciones && <p className="text-xs text-muted-foreground mt-1">{report.observaciones}</p>}
                            </TableCell>
                            <TableCell>
                                <Badge variant={report.estado === 'No resuelto' ? 'destructive' : 'secondary'}>
                                    {report.estado}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <span className="flex items-center gap-2 text-muted-foreground text-xs">
                                    <Clock className="h-3 w-3" />
                                    {formatDistanceToNow(new Date(report.fechaGeneracion), { addSuffix: true, locale: es })}
                                </span>
                            </TableCell>
                            <TableCell className="text-right">
                                {report.estado === 'No resuelto' && (
                                     <Button size="sm" onClick={() => onUpdateStatus(report.id, 'Reparado')}>
                                        <CheckCircle className="mr-2 h-4 w-4"/>
                                        Marcar como Reparado
                                    </Button>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
         <div className="grid gap-4 md:hidden">
            {reports.map((report) => (
                <Card key={report.id}>
                    <CardHeader>
                        <CardTitle className="text-base">{report.itemNombre} - {report.aulaNombre}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                             <Clock className="h-4 w-4" />
                            {formatDistanceToNow(new Date(report.fechaGeneracion), { addSuffix: true, locale: es })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {report.observaciones && <p className="text-sm text-muted-foreground">{report.observaciones}</p>}
                        <div>
                             <Badge variant={report.estado === 'No resuelto' ? 'destructive' : 'secondary'}>
                                {report.estado}
                            </Badge>
                        </div>
                         {report.estado === 'No resuelto' && (
                            <Button size="sm" className="w-full" onClick={() => onUpdateStatus(report.id, 'Reparado')}>
                               <CheckCircle className="mr-2 h-4 w-4"/>
                               Marcar como Reparado
                           </Button>
                       )}
                    </CardContent>
                </Card>
            ))}
        </div>
        </>

    )
}

function ReportsPageContent() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [filter, setFilter] = useState<'No resuelto' | 'Reparado'>('No resuelto');

    const reportsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'reportes_reparacion'), where('estado', '==', filter)) : null,
        [firestore, filter]
    );
    const { data: reports, isLoading } = useCollection<ReporteReparacion>(reportsQuery);

    const handleUpdateStatus = async (id: string, estado: 'Reparado' | 'No resuelto') => {
        if (!firestore) return;
        const reportRef = doc(firestore, 'reportes_reparacion', id);
        try {
            await updateDoc(reportRef, { estado: estado });
            toast({
                title: "Reporte Actualizado",
                description: `El reporte ha sido marcado como ${estado.toLowerCase()}.`
            });
        } catch (error) {
            console.error("Error updating report:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'No se pudo actualizar el estado del reporte.'
            });
        }
    };
    

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Reportes de Reparación</h1>
                <p className="text-muted-foreground">Ver y gestionar todos los reportes de reparaciones pendientes y completadas.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Lista de Reportes</CardTitle>
                    <CardDescription>Filtra para ver los reportes pendientes o los que ya han sido completados.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Tabs value={filter} onValueChange={(value) => setFilter(value as 'No resuelto' | 'Reparado')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 max-w-md mb-4">
                            <TabsTrigger value="No resuelto">Pendientes</TabsTrigger>
                            <TabsTrigger value="Reparado">Completados</TabsTrigger>
                        </TabsList>
                        <TabsContent value="No resuelto">
                            <ReportsList reports={reports} isLoading={isLoading} onUpdateStatus={handleUpdateStatus} />
                        </TabsContent>
                        <TabsContent value="Reparado">
                            <ReportsList reports={reports} isLoading={isLoading} onUpdateStatus={handleUpdateStatus} />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

        </div>
    );
}

export default function ReportsPage() {
    return (
        <ReportsPageContent />
    )
}

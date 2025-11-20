"use client";

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDoc, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import type { RevisionAula, ReporteReparacion, ItemRevision } from "@/lib/definitions";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, User, Check, AlertTriangle, Settings, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

const getStatusInfo = (estado: ItemRevision['estado'], repairStatus?: 'No resuelto' | 'Reparado') => {
    switch (estado) {
        case 'OK':
            return { icon: Check, color: 'text-green-600', label: 'OK' };
        case 'Mejorable':
            return { icon: AlertTriangle, color: 'text-yellow-600', label: 'Mejorable' };
        case 'Revisar urgente':
            if (repairStatus === 'Reparado') {
                return { icon: Settings, color: 'text-blue-600', label: 'Reparado' };
            }
            return { icon: Wrench, color: 'text-red-600', label: 'Reparación Pendiente' };
        default:
            return { icon: Check, color: 'text-gray-500', label: 'Desconocido' };
    }
}


function ReviewDetailPageContent({ reviewId }: { reviewId: string }) {
    const firestore = useFirestore();

    const reviewDocRef = useMemoFirebase(
        () => firestore ? doc(firestore, 'revisiones_aula', reviewId) : null,
        [firestore, reviewId]
    );
    const { data: review, isLoading: isLoadingReview } = useDoc<RevisionAula>(reviewDocRef);

    const repairReportsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'reportes_reparacion'), where('revisionAulaId', '==', reviewId)) : null,
        [firestore, reviewId]
    );
    const { data: repairReports, isLoading: isLoadingReports } = useCollection<ReporteReparacion>(repairReportsQuery);

    const repairStatusMap = useMemo(() => {
        if (!repairReports) return {};
        return repairReports.reduce((acc, report) => {
            acc[report.itemFormularioId] = report.estado;
            return acc;
        }, {} as Record<string, 'No resuelto' | 'Reparado'>);
    }, [repairReports]);
    

    const isLoading = isLoadingReview || isLoadingReports;

    if (isLoading) {
        return (
             <div className="container mx-auto py-8 space-y-6">
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-6 w-1/2" />
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
                 <Card>
                    <CardHeader><Skeleton className="h-8 w-1/4" /></CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!review) {
        return (
            <div className="container mx-auto py-8">
                 <Card className="border-destructive">
                    <CardHeader>
                        <CardTitle>Revisión no encontrada</CardTitle>
                        <CardDescription className="text-destructive">No se pudo encontrar una revisión con el ID proporcionado.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Detalle de Revisión</h1>
                <p className="text-muted-foreground">Formulario: "{review.formularioNombre}"</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <User className="h-6 w-6 text-primary"/>
                        <CardTitle className="text-lg">Realizada por:</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xl font-semibold">{review.nombreOrdenanza}</p>
                    </CardContent>
                </Card>
                <Card>
                     <CardHeader className="flex-row items-center gap-4 space-y-0">
                        <Calendar className="h-6 w-6 text-primary"/>
                        <CardTitle className="text-lg">Fecha y Hora:</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className="text-xl font-semibold">{format(new Date(review.fechaHora), "d MMMM, yyyy 'a las' HH:mm", { locale: es })}</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Ítems Revisados</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {review.items.map(item => {
                             const statusInfo = getStatusInfo(item.estado, repairStatusMap[item.itemId]);
                             return (
                                <div key={item.itemId} className="border-b pb-4 last:border-b-0 last:pb-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-semibold text-lg">{item.itemNombre}</h4>
                                        <Badge variant="outline" className={cn("text-base", statusInfo.color)}>
                                            <statusInfo.icon className="mr-2 h-4 w-4"/>
                                            {statusInfo.label}
                                        </Badge>
                                    </div>
                                    {item.observaciones && (
                                        <p className="text-sm text-muted-foreground mt-2 pl-2 border-l-2 ml-1">
                                            {item.observaciones}
                                        </p>
                                    )}
                                </div>
                             )
                        })}
                    </div>
                </CardContent>
            </Card>

            {review.comentariosGenerales && (
                 <Card>
                    <CardHeader>
                        <CardTitle>Comentarios Generales</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{review.comentariosGenerales}</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default function ReviewDetailPage() {
    const params = useParams();
    const reviewId = params.id as string;
  
    if (!reviewId) {
      return <p>Cargando...</p>;
    }
  
    return <ReviewDetailPageContent reviewId={reviewId} />;
  }
  
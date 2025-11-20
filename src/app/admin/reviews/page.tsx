"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import type { RevisionAula } from "@/lib/definitions";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

function ReviewsPageContent() {
    const firestore = useFirestore();
    const router = useRouter();

    const reviewsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'revisiones_aula'), orderBy('fechaHora', 'desc')) : null,
        [firestore]
    );
    const { data: reviews, isLoading } = useCollection<RevisionAula>(reviewsQuery);

    const handleRowClick = (reviewId: string) => {
        router.push(`/admin/reviews/${reviewId}`);
    };
    
    return (
        <div className="container mx-auto py-8 space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Historial de Revisiones</h1>
                <p className="text-muted-foreground">Consulta todas las revisiones de aulas enviadas por los ordenanzas.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Revisiones Recientes</CardTitle>
                    <CardDescription>Esta es una lista de todos los formularios de revisión completados, ordenados del más reciente al más antiguo.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Aula</TableHead>
                                    <TableHead className="hidden sm:table-cell">Formulario</TableHead>
                                    <TableHead>Ordenanza</TableHead>
                                    <TableHead className="hidden md:table-cell">Fecha y Hora</TableHead>
                                    <TableHead className="text-right"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-32" /></TableCell>
                                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                            <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-40" /></TableCell>
                                            <TableCell><Skeleton className="h-8 w-8 ml-auto rounded-full" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : reviews && reviews.length > 0 ? (
                                    reviews.map((review) => (
                                        <TableRow key={review.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleRowClick(review.id)}>
                                            <TableCell className="font-medium">{review.aulaNombre}</TableCell>
                                            <TableCell className="hidden sm:table-cell text-muted-foreground">{review.formularioNombre}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-muted-foreground" />
                                                    <span>{review.nombreOrdenanza}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                     <Calendar className="h-4 w-4" />
                                                     <span>{format(new Date(review.fechaHora), "d MMM yyyy, HH:mm", { locale: es })}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            No se han encontrado revisiones.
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

export default function ReviewsPage() {
    return (
        <ReviewsPageContent />
    )
}

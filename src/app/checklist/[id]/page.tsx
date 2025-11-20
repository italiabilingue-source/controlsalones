"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ChecklistForm from "@/components/checklist/checklist-form";
import { useFirebase } from "@/firebase";
import { doc, getDoc, collection, query, where, getDocs, writeBatch } from "firebase/firestore";
import { useEffect, useState } from "react";
import type { Aula, Formulario, AsignacionFormularioAula, RevisionAula, ItemRevision, ReporteReparacion, ItemFormulario } from "@/lib/definitions";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams } from "next/navigation";


function ChecklistPageContent({ aulaId }: { aulaId: string }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();

    const [aula, setAula] = useState<Aula | null>(null);
    const [formulario, setFormulario] = useState<Formulario | null>(null);
    const [asignacion, setAsignacion] = useState<AsignacionFormularioAula | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!firestore || !aulaId) return;

        const fetchChecklistData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // 1. Fetch Aula
                const aulaRef = doc(firestore, 'aulas', aulaId);
                const aulaSnap = await getDoc(aulaRef);

                if (!aulaSnap.exists()) {
                    throw new Error("El aula no fue encontrada.");
                }
                const aulaData = { id: aulaSnap.id, ...aulaSnap.data() } as Aula;
                setAula(aulaData);
                
                // 2. Find the assignment for this classroom (aula)
                const q = query(collection(firestore, "asignaciones_formulario_aula"), where("aulaId", "==", aulaId));
                const querySnapshot = await getDocs(q);
                
                if (querySnapshot.empty) {
                    throw new Error("Esta aula no tiene un formulario de revisión asignado.");
                }

                const asignacionData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as AsignacionFormularioAula;
                setAsignacion(asignacionData);

                // 3. Fetch the Formulario using the ID from the assignment
                if (!asignacionData.formularioId) {
                     throw new Error("La asignación encontrada no tiene un ID de formulario.");
                }
                const formularioRef = doc(firestore, 'formularios', asignacionData.formularioId);
                const formularioSnap = await getDoc(formularioRef);

                if (!formularioSnap.exists()) {
                    throw new Error("El formulario asignado no fue encontrado.");
                }
                
                const itemsCollectionRef = collection(firestore, 'formularios', asignacionData.formularioId, 'items_formulario');
                const itemsSnapshot = await getDocs(itemsCollectionRef);
                const itemsData = itemsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ItemFormulario));

                setFormulario({ id: formularioSnap.id, nombre: formularioSnap.data().nombre, items: itemsData });


            } catch (err: any) {
                console.error("Fetch Error: ", err);
                setError(err.message || "Ocurrió un error al cargar los datos.");
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: err.message || "No se pudieron cargar los datos para la revisión.",
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchChecklistData();

    }, [firestore, aulaId, toast]);
    
    const handleFormSubmit = async (data: any) => {
        if (!firestore || !aula || !formulario || !asignacion) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo enviar el formulario. Faltan datos esenciales." });
            return;
        }
    
        try {
            const batch = writeBatch(firestore);
    
            // 1. Create the main Revision document
            // Change: Store revisions in a root collection for easier querying
            const revisionesCollectionRef = collection(firestore, 'revisiones_aula');
            const newRevisionRef = doc(revisionesCollectionRef);
    
            const revisionData: Omit<RevisionAula, 'id'> = {
                asignacionFormularioAulaId: asignacion.id,
                aulaId: aula.id,
                aulaNombre: aula.nombre,
                formularioId: formulario.id,
                formularioNombre: formulario.nombre,
                nombreOrdenanza: data.nombreOrdenanza,
                fechaHora: new Date().toISOString(),
                items: data.items.map((item: any): ItemRevision => {
                    const itemDetails = formulario.items.find(i => i.id === item.itemId);
                    return {
                        itemId: item.itemId,
                        itemNombre: itemDetails?.nombre || 'Nombre no encontrado',
                        estado: item.estado,
                        observaciones: item.observaciones || "",
                    }
                }),
                comentariosGenerales: data.comentariosGenerales,
            };
            batch.set(newRevisionRef, revisionData);
    
            // 2. Create repair reports for items marked as "Revisar urgente"
            const reportesCollectionRef = collection(firestore, 'reportes_reparacion');
            const urgentItems = data.items.filter((item: any) => item.estado === 'Revisar urgente');
    
            for (const item of urgentItems) {
                const itemDetails = formulario.items.find(i => i.id === item.itemId);
                if (itemDetails) {
                    const newReportRef = doc(reportesCollectionRef);
                    const reportData: Omit<ReporteReparacion, 'id'> = {
                        revisionAulaId: newRevisionRef.id,
                        fechaGeneracion: new Date().toISOString(),
                        itemFormularioId: item.itemId,
                        itemNombre: itemDetails.nombre,
                        aulaId: aula.id,
                        aulaNombre: aula.nombre,
                        observaciones: item.observaciones || "",
                        estado: 'No resuelto',
                    };
                    batch.set(newReportRef, reportData);
                }
            }
    
            await batch.commit();
    
            toast({
                title: "Revisión Guardada",
                description: `El formulario para el aula ${aula.nombre} ha sido guardado exitosamente.`,
            });
    
            router.push('/ordenanza');
    
        } catch (error) {
             console.error("Submit Error:", error);
             toast({
                variant: "destructive",
                title: "Error al guardar",
                description: "Hubo un problema al guardar la revisión. Inténtalo de nuevo.",
            });
        }
    };


    if (isLoading) {
        return (
            <div className="container mx-auto space-y-4 py-8">
                <Skeleton className="h-12 w-1/3" />
                <Skeleton className="h-8 w-1/2" />
                <Card>
                    <CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (error) {
        return (
            <div className="container mx-auto py-8">
                <Card className="border-destructive">
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                        <CardDescription className="text-destructive">{error}</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    if (!aula || !formulario) {
        return <p className="py-8 container mx-auto text-center">No se encontraron datos para la revisión.</p>;
    }


    return (
        <div className="container mx-auto py-8">
           <ChecklistForm aula={aula} formulario={formulario} onSubmit={handleFormSubmit} />
        </div>
    );
}


export default function ChecklistPage() {
    const params = useParams();
    const aulaId = params.id as string;

    if (!aulaId) {
        // You can render a loading state or a not found message
        return <p>Cargando...</p>;
    }

    return (
        <ChecklistPageContent aulaId={aulaId} />
    )
}

"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ChecklistForm from "@/components/checklist/checklist-form";
import { useAuth, useFirebase, useUser } from "@/firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import type { Aula, Formulario, ItemFormulario } from "@/lib/definitions";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useRouter } from "next/navigation";


function ChecklistPageContent({ params }: { params: { id: string } }) {
    const { firestore } = useFirebase();
    const { user } = useUser(); // User from Firebase Auth
    const { user: simulatedUser, role } = useAuth(); // User from local mock
    const { toast } = useToast();
    const router = useRouter();

    const [aula, setAula] = useState<Aula | null>(null);
    const [formulario, setFormulario] = useState<Formulario | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!firestore || !params.id) return;

        const fetchChecklistData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // 1. Fetch Aula
                const aulaRef = doc(firestore, 'aulas', params.id);
                const aulaSnap = await getDoc(aulaRef);

                if (!aulaSnap.exists()) {
                    throw new Error("El aula no fue encontrada.");
                }
                const aulaData = { id: aulaSnap.id, ...aulaSnap.data() } as Aula;
                setAula(aulaData);

                // 2. Fetch assigned Formulario
                if (!aulaData.formularioId) {
                    throw new Error("Esta aula no tiene un formulario de revisión asignado.");
                }

                const formularioRef = doc(firestore, 'formularios', aulaData.formularioId);
                const formularioSnap = await getDoc(formularioRef);

                if (!formularioSnap.exists()) {
                    throw new Error("El formulario asignado no fue encontrado.");
                }
                
                const itemsData = (formularioSnap.data().items || []).map((item: any) => ({...item}));

                setFormulario({ id: formularioSnap.id, ...formularioSnap.data(), items: itemsData } as Formulario);

            } catch (err: any) {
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

    }, [firestore, params.id, toast]);
    
    const handleFormSubmit = async (data: any) => {
        if (!firestore || !user || !aula || !formulario) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo enviar el formulario." });
            return;
        }

        const revision = {
            aulaId: aula.id,
            formularioId: formulario.id,
            usuarioId: user.uid, // Use real firebase auth user ID
            fechaHora: new Date().toISOString(),
            items: data.items,
            comentariosGenerales: data.comentariosGenerales,
        };

        try {
            await addDocumentNonBlocking(collection(firestore, 'revisiones_aula'), revision);

            toast({
                title: "Revisión Guardada",
                description: `El formulario para el aula ${aula.nombre} ha sido guardado exitosamente.`,
            });

            router.push('/ordenanza');

        } catch (error) {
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

    if (!aula || !formulario || !simulatedUser) {
        return <p className="py-8 container mx-auto text-center">No se encontraron datos para la revisión.</p>;
    }


    return (
        <div className="container mx-auto py-8">
           <ChecklistForm aula={aula} formulario={formulario} user={simulatedUser} onSubmit={handleFormSubmit} />
        </div>
    );
}

export default function ChecklistPage({ params }: { params: { id: string } }) {
    return (
        <ChecklistPageContent params={params} />
    )
}

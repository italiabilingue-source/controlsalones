"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, getDocs, writeBatch, query } from "firebase/firestore";
import { useFirestore } from "@/firebase/provider";
import type { Formulario } from "@/lib/definitions";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import FormTemplateEditor from "@/components/forms/form-template-editor";
import { useToast } from "@/hooks/use-toast";

function FormsPageContent() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
    const { data: formTemplates, isLoading } = useCollection<Formulario>(formulariosQuery);

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingForm, setEditingForm] = useState<Formulario | null>(null);
    const [itemCounts, setItemCounts] = useState<Record<string, number>>({});
    const [isLoadingCounts, setIsLoadingCounts] = useState(false);


    useEffect(() => {
        if (formTemplates && firestore) {
            setIsLoadingCounts(true);
            const counts: Record<string, number> = {};
            const promises = formTemplates.map(async (template) => {
                const itemsColRef = collection(firestore, 'formularios', template.id, 'items_formulario');
                const snapshot = await getDocs(itemsColRef);
                counts[template.id] = snapshot.size;
            });
            Promise.all(promises).then(() => {
                setItemCounts(counts);
                setIsLoadingCounts(false);
            });
        }
    }, [formTemplates, firestore]);

    const handleAddNew = () => {
        setEditingForm(null);
        setIsSheetOpen(true);
    };

    const handleEdit = (form: Formulario) => {
        setEditingForm(form);
        setIsSheetOpen(true);
    };

    const handleDelete = async (formId: string) => {
        if (!firestore) return;
        if (confirm("¿Estás seguro de que quieres eliminar este formulario? Esta acción no se puede deshacer y eliminará los ítems asociados.")) {
            try {
                const formRef = doc(firestore, "formularios", formId);
                const itemsColRef = collection(formRef, 'items_formulario');
                
                const batch = writeBatch(firestore);

                // Delete all items in the subcollection
                const itemsSnapshot = await getDocs(itemsColRef);
                itemsSnapshot.forEach(doc => {
                    batch.delete(doc.ref);
                });

                // Delete the main form document
                batch.delete(formRef);

                await batch.commit();
                toast({ title: "Formulario Eliminado" });
            } catch (error) {
                console.error("Error deleting form: ", error);
                toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar el formulario." });
            }
        }
    };
    
    const handleSheetClose = () => {
        setIsSheetOpen(false);
        setEditingForm(null);
    }

    return (
        <div className="space-y-8 container mx-auto py-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">Formularios</h1>
                    <p className="text-muted-foreground">Crear, editar y borrar formularios de revisión.</p>
                </div>
                <Button onClick={handleAddNew}>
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
                                       {isLoadingCounts ? <Skeleton className="h-5 w-12" /> : <Badge variant="secondary">{itemCounts[template.id] || 0} ítems</Badge>}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEdit(template)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Eliminar" onClick={() => handleDelete(template.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No se encontraron formularios. Haz clic en "Nuevo Formulario" para crear uno.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    </div>
                </CardContent>
            </Card>

            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="sm:max-w-lg w-full">
                    <SheetHeader>
                        <SheetTitle>{editingForm ? 'Editar Formulario' : 'Crear Nuevo Formulario'}</SheetTitle>
                        <SheetDescription>
                            {editingForm ? `Editando "${editingForm.nombre}".` : 'Añade un nombre y los ítems que se deben revisar.'}
                        </SheetDescription>
                    </SheetHeader>
                    <FormTemplateEditor 
                        formTemplate={editingForm}
                        onSave={handleSheetClose}
                        onCancel={handleSheetClose}
                    />
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default function FormsPage() {
    return (
        <FormsPageContent />
    )
}

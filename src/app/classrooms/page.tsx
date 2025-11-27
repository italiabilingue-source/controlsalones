"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore } from "@/firebase";
import { collection, doc, deleteDoc, query, where, getDocs, writeBatch, addDoc, setDoc } from "firebase/firestore";
import type { Aula, Formulario, AsignacionFormularioAula } from "@/lib/definitions";
import { Building, Edit, PlusCircle, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


function ClassroomDialog({
  isOpen,
  onClose,
  classroomId,
  classroomName,
  onSave,
}: {
  isOpen: boolean,
  onClose: () => void,
  classroomId?: string,
  classroomName?: string,
  onSave: (data: { nombre: string }) => void,
}) {
  const [name, setName] = useState(classroomName || "");

  useEffect(() => {
    setName(classroomName || "");
  }, [classroomId, classroomName]);


  const handleSubmit = () => {
    onSave({ nombre: name });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{classroomId ? "Editar Aula" : "Nueva Aula"}</DialogTitle>
          <DialogDescription>
            {classroomId ? "Edita el nombre de esta aula." : "Crea una nueva aula para registrar revisiones."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Nombre</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function ClassroomsPageContent() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedClassroom, setSelectedClassroom] = useState<Partial<Aula> | null>(null);

    const aulasQuery = useMemo(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
    const { data: classrooms, isLoading: isLoadingClassrooms } = useCollection<Aula>(aulasQuery);

    const formulariosQuery = useMemo(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
    const { data: formTemplates, isLoading: isLoadingForms } = useCollection<Formulario>(formulariosQuery);
    
    const asignacionesQuery = useMemo(() => firestore ? collection(firestore, 'asignaciones_formulario_aula') : null, [firestore]);
    const { data: assignments, isLoading: isLoadingAssignments } = useCollection<AsignacionFormularioAula>(asignacionesQuery);

    const isLoading = isLoadingClassrooms || isLoadingForms || isLoadingAssignments;

    const classroomAssignments = useMemo(() => {
        if (!assignments) return {};
        return assignments.reduce((acc, assign) => {
            acc[assign.aulaId] = assign.formularioId;
            return acc;
        }, {} as Record<string, string>);
    }, [assignments]);


    const handleFormAssignment = async (classroomId: string, formId: string) => {
        if (!firestore) return;

        const asignacionRef = collection(firestore, "asignaciones_formulario_aula");
        const q = query(asignacionRef, where("aulaId", "==", classroomId));
        
        try {
            const querySnapshot = await getDocs(q);
            const batch = writeBatch(firestore);

            querySnapshot.forEach(doc => {
                batch.delete(doc.ref);
            });
            
            if (formId !== 'none') {
                const newAssignment = {
                    aulaId: classroomId,
                    formularioId: formId
                };
                const newDocRef = doc(asignacionRef);
                batch.set(newDocRef, newAssignment);
            }

            await batch.commit();

            toast({
                title: "Asignación actualizada",
                description: `El formulario para el aula ha sido actualizado.`,
            });
        } catch (error) {
            console.error("Error updating assignment: ", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "No se pudo actualizar la asignación.",
            });
        }
    };
    
    const handleAddNew = () => {
        setSelectedClassroom(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (classroom: Aula) => {
        setSelectedClassroom(classroom);
        setIsDialogOpen(true);
    };

    const handleSaveClassroom = async (data: { nombre: string }) => {
        if (!firestore || !data.nombre) {
            toast({ variant: "destructive", title: "El nombre es requerido." });
            return;
        }

        try {
            if (selectedClassroom?.id) {
                await setDoc(doc(firestore, "aulas", selectedClassroom.id), data, { merge: true });
                toast({ title: "Aula actualizada" });
            } else {
                await addDoc(collection(firestore, "aulas"), data);
                toast({ title: "Aula creada" });
            }
        } catch (e: any) {
             toast({ variant: "destructive", title: "Error al guardar", description: e.message });
        }
    };

    const handleDelete = async (classroomId: string) => {
        if (!firestore) return;
        if (confirm("¿Estás seguro de que quieres eliminar esta aula? Esto también eliminará las asignaciones asociadas.")) {
            try {
                await deleteDoc(doc(firestore, "aulas", classroomId));
    
                const asignacionRef = collection(firestore, "asignaciones_formulario_aula");
                const q = query(asignacionRef, where("aulaId", "==", classroomId));
                const querySnapshot = await getDocs(q);
                
                const batch = writeBatch(firestore);
                querySnapshot.forEach(doc => {
                    batch.delete(doc.ref);
                });
                await batch.commit();
                
                toast({ title: "Aula y asignaciones eliminadas" });

            } catch(e: any) {
                console.error("Failed to delete classroom or assignments", e)
                toast({ 
                    variant: 'destructive', 
                    title: 'Error al eliminar',
                    description: e.message || 'No se pudo completar la eliminación.'
                });
            }
        }
    };


    return (
        <div className="space-y-8 container mx-auto py-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                  <h1 className="text-3xl font-bold font-headline tracking-tight">Aulas</h1>
                  <p className="text-muted-foreground">Crear aulas y asignar formularios de revisión.</p>
              </div>
              <Button onClick={handleAddNew} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Nueva Aula
              </Button>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Gestión y Asignación</CardTitle>
                    <CardDescription>Añade, edita o elimina aulas y selecciona qué formulario de revisión corresponde a cada una.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                        <Table className="hidden md:table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Aula</TableHead>
                                    <TableHead>Formulario Asignado</TableHead>
                                    <TableHead className="text-right w-[120px]">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                                            <TableCell><Skeleton className="h-10 w-full max-w-sm" /></TableCell>
                                            <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : classrooms && classrooms.length > 0 ? (
                                    classrooms.map((classroom) => (
                                    <TableRow key={classroom.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <Building className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                  <p>{classroom.nombre}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select 
                                                value={classroomAssignments[classroom.id] || 'none'}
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
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEdit(classroom)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Eliminar" onClick={() => handleDelete(classroom.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            No hay aulas registradas.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                         <div className="md:hidden">
                            {isLoading ? (
                                <div className="p-4 space-y-4">
                                     {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
                                </div>
                            ) : classrooms && classrooms.length > 0 ? (
                                <div className="space-y-4 p-2">
                                {classrooms.map((classroom) => (
                                    <div key={classroom.id} className="border rounded-lg p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium flex items-center gap-2">
                                                <Building className="h-4 w-4 text-muted-foreground" />
                                                {classroom.nombre}
                                            </p>
                                            <div>
                                                <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEdit(classroom)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Eliminar" onClick={() => handleDelete(classroom.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                         <Select 
                                            value={classroomAssignments[classroom.id] || 'none'}
                                            onValueChange={(value) => handleFormAssignment(classroom.id, value)}
                                            disabled={!formTemplates}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Seleccionar formulario" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Ninguno</SelectItem>
                                                {formTemplates?.map(template => (
                                                    <SelectItem key={template.id} value={template.id}>{template.nombre}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ))}
                                </div>
                            ) : (
                                 <p className="h-24 text-center flex items-center justify-center text-muted-foreground">
                                    No hay aulas registradas.
                                </p>
                            )}
                         </div>
                    </div>
                </CardContent>
            </Card>
            
            {isDialogOpen && (
              <ClassroomDialog 
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                classroomId={selectedClassroom?.id}
                classroomName={selectedClassroom?.nombre}
                onSave={handleSaveClassroom}
              />
            )}
        </div>
    )
}

export default function ClassroomsPage() {
    return (
        <ClassroomsPageContent />
    )
}
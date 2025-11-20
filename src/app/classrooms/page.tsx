"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc, deleteDoc } from "firebase/firestore";
import type { Aula, Formulario } from "@/lib/definitions";
import { Building, Edit, PlusCircle, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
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
  classroom,
}: {
  isOpen: boolean,
  onClose: () => void,
  classroom: Partial<Aula> | null
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [name, setName] = useState(classroom?.nombre || "");
  const [description, setDescription] = useState(classroom?.descripcion || "");

  const handleSubmit = async () => {
    if (!firestore || !name) {
      toast({ variant: "destructive", title: "El nombre es requerido." });
      return;
    }
    const data = { nombre: name, descripcion: description };
    
    if (classroom?.id) {
      // Update
      await updateDocumentNonBlocking(doc(firestore, "aulas", classroom.id), data);
      toast({ title: "Aula actualizada" });
    } else {
      // Create
      await addDocumentNonBlocking(collection(firestore, "aulas"), data);
      toast({ title: "Aula creada" });
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{classroom?.id ? "Editar Aula" : "Nueva Aula"}</DialogTitle>
          <DialogDescription>
            {classroom?.id ? "Edita los detalles de esta aula." : "Crea una nueva aula para registrar revisiones."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Nombre</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Descripción</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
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
    const [selectedClassroom, setSelectedClassroom] = useState<Aula | null>(null);

    const aulasQuery = useMemoFirebase(() => firestore ? collection(firestore, 'aulas') : null, [firestore]);
    const { data: classrooms, isLoading: isLoadingClassrooms } = useCollection<Aula>(aulasQuery);

    const formulariosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'formularios') : null, [firestore]);
    const { data: formTemplates, isLoading: isLoadingForms } = useCollection<Formulario>(formulariosQuery);

    const isLoading = isLoadingClassrooms || isLoadingForms;

    const handleFormAssignment = (classroomId: string, formId: string) => {
        if (!firestore) return;
        const classroomRef = doc(firestore, "aulas", classroomId);
        // Firestore doesn't like 'undefined', so we use 'null' for deletion.
        const newFormularioId = formId === 'none' ? null : formId;

        updateDocumentNonBlocking(classroomRef, { formularioId: newFormularioId });

        toast({
            title: "Asignación actualizada",
            description: `El formulario para el aula ha sido actualizado.`,
        });
    };
    
    const handleAddNew = () => {
        setSelectedClassroom(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (classroom: Aula) => {
        setSelectedClassroom(classroom);
        setIsDialogOpen(true);
    };

    const handleDelete = async (classroomId: string) => {
        if (!firestore) return;
        if (confirm("¿Estás seguro de que quieres eliminar esta aula?")) {
            await deleteDoc(doc(firestore, "aulas", classroomId));
            toast({ title: "Aula eliminada" });
        }
    };


    return (
        <div className="space-y-8 container mx-auto py-8">
            <div className="flex items-center justify-between">
              <div>
                  <h1 className="text-3xl font-bold font-headline tracking-tight">Aulas</h1>
                  <p className="text-muted-foreground">Crear aulas y asignar formularios de revisión.</p>
              </div>
              <Button onClick={handleAddNew}>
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
                    <div className="border rounded-lg">
                        <Table>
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
                                                  {classroom.descripcion && <p className="text-xs text-muted-foreground">{classroom.descripcion}</p>}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select 
                                                defaultValue={classroom.formularioId || 'none'}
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
                    </div>
                </CardContent>
            </Card>
            
            {isDialogOpen && (
              <ClassroomDialog 
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                classroom={selectedClassroom}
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

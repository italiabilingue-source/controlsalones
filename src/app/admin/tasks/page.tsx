"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore } from "@/firebase";
import { collection, doc, deleteDoc } from "firebase/firestore";
import type { TareaDiaria } from "@/lib/definitions";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import TaskEditor from "@/components/tasks/task-editor";
import { useToast } from "@/hooks/use-toast";

function DailyTasksPageContent() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const tareasQuery = useMemo(() => firestore ? collection(firestore, 'tareasDiarias') : null, [firestore]);
    const { data: dailyTasks, isLoading } = useCollection<TareaDiaria>(tareasQuery);

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TareaDiaria | null>(null);

    const handleAddNew = () => {
        setEditingTask(null);
        setIsSheetOpen(true);
    };

    const handleEdit = (task: TareaDiaria) => {
        setEditingTask(task);
        setIsSheetOpen(true);
    };

    const handleDelete = async (taskId: string) => {
        if (!firestore) return;
        if (confirm("¿Estás seguro de que quieres eliminar esta tarea? Esta acción no se puede deshacer.")) {
            try {
                await deleteDoc(doc(firestore, "tareasDiarias", taskId));
                toast({ title: "Tarea Eliminada" });
            } catch (error) {
                console.error("Error deleting task: ", error);
                toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar la tarea." });
            }
        }
    };
    
    const handleSheetClose = () => {
        setIsSheetOpen(false);
        setEditingTask(null);
    }

    return (
        <div className="space-y-8 container mx-auto py-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">Gestión de Tareas Diarias</h1>
                    <p className="text-muted-foreground">Crear, editar y borrar las tareas fijas para los ordenanzas.</p>
                </div>
                <Button onClick={handleAddNew} className="w-full sm:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nueva Tarea
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Tareas Diarias Configuradas</CardTitle>
                    <CardDescription>Estas tareas se repetirán todos los días en los horarios especificados.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre de la Tarea</TableHead>
                                <TableHead>Horarios Programados</TableHead>
                                <TableHead className="text-right w-[120px]">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-full max-w-md" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : dailyTasks && dailyTasks.length > 0 ? (
                                dailyTasks.map((task) => (
                                <TableRow key={task.id} className="hover:bg-muted/50">
                                    <TableCell className="font-medium">{task.nombre}</TableCell>
                                    <TableCell>
                                       <div className="flex flex-wrap gap-2">
                                         {task.horarios.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)).map(h => 
                                            <Badge key={`${h.horaInicio}-${h.horaFin}`} variant="secondary">
                                                {h.horaInicio} - {h.horaFin}
                                            </Badge>
                                         )}
                                       </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => handleEdit(task)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Eliminar" onClick={() => handleDelete(task.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No se encontraron tareas. Haz clic en "Nueva Tarea" para crear una.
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
                        <SheetTitle>{editingTask ? 'Editar Tarea' : 'Crear Nueva Tarea'}</SheetTitle>
                        <SheetDescription>
                            {editingTask ? `Editando "${editingTask.nombre}".` : 'Añade un nombre y los horarios en que debe realizarse.'}
                        </SheetDescription>
                    </SheetHeader>
                    <TaskEditor
                        task={editingTask}
                        onSave={handleSheetClose}
                        onCancel={handleSheetClose}
                    />
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default function DailyTasksPage() {
    return (
        <DailyTasksPageContent />
    )
}

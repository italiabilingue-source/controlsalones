"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TareaDiaria } from "@/lib/definitions";
import { useFirestore } from "@/firebase";
import { collection, doc, addDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

const timeString = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "El formato debe ser HH:MM (ej. 08:00)");

const taskSchema = z.object({
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
  horarios: z.array(timeString).min(1, "Debe haber al menos un horario."),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskEditorProps {
  task?: TareaDiaria | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function TaskEditor({ task, onSave, onCancel }: TaskEditorProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      nombre: task?.nombre || "",
      horarios: task?.horarios && task.horarios.length > 0 ? task.horarios : ["08:00"],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "horarios",
  });

  const onSubmit = async (data: TaskFormValues) => {
    if (!firestore) return;

    // Remove duplicate times
    const uniqueData = {
        ...data,
        horarios: [...new Set(data.horarios)]
    };
    
    try {
      if (task) {
        // Update existing task
        const taskRef = doc(firestore, 'tareasDiarias', task.id);
        await updateDoc(taskRef, uniqueData);
        toast({ title: "Tarea Actualizada", description: `"${uniqueData.nombre}" ha sido actualizada.` });
      } else {
        // Create new task
        await addDoc(collection(firestore, 'tareasDiarias'), uniqueData);
        toast({ title: "Tarea Creada", description: `"${uniqueData.nombre}" ha sido creada exitosamente.` });
      }
      onSave();
    } catch (error) {
        console.error("Error saving task: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudo guardar la tarea.",
        });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full flex flex-col">
        <ScrollArea className="flex-1 pr-6">
            <div className="space-y-6 py-4">
                <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nombre de la Tarea</FormLabel>
                    <FormControl>
                        <Input placeholder="Ej: Barrido del pasillo principal" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Horarios de Realización</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex items-center gap-2">
                                <FormField
                                control={form.control}
                                name={`horarios.${index}`}
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <div className="relative">
                                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input type="time" className="pl-9" {...field} />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className={cn("text-destructive hover:text-destructive", fields.length <= 1 && "invisible")}
                                    onClick={() => remove(index)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => append("12:00")}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Añadir Horario
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </ScrollArea>
        
        <div className="flex justify-end gap-4 pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
            <Button type="submit">Guardar Tarea</Button>
        </div>
      </form>
    </Form>
  );
}

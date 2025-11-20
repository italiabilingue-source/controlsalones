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
import { PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Formulario } from "@/lib/definitions";
import { useFirestore } from "@/firebase";
import { addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

const formTemplateSchema = z.object({
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
  items: z.array(
    z.object({
      nombre: z.string().min(1, "El nombre del ítem es requerido."),
    })
  ).min(1, "Debe haber al menos un ítem."),
});

type FormTemplateValues = z.infer<typeof formTemplateSchema>;

interface FormTemplateEditorProps {
  formTemplate?: Formulario | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function FormTemplateEditor({ formTemplate, onSave, onCancel }: FormTemplateEditorProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<FormTemplateValues>({
    resolver: zodResolver(formTemplateSchema),
    defaultValues: {
        nombre: "",
        items: [{ nombre: "" }],
    },
  });

  useEffect(() => {
    if (formTemplate) {
        form.reset({
            nombre: formTemplate.nombre,
            items: formTemplate.items.length > 0 ? formTemplate.items.map(item => ({ nombre: item.nombre })) : [{ nombre: "" }],
        });
    } else {
        form.reset({
            nombre: "",
            items: [{ nombre: "" }],
        });
    }
  }, [formTemplate, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const onSubmit = async (data: FormTemplateValues) => {
    if (!firestore) return;

    try {
        if (formTemplate) {
            // Update existing form
            const formRef = doc(firestore, 'formularios', formTemplate.id);
            const itemsWithIds = data.items.map((item, index) => ({
                id: formTemplate.items?.[index]?.id || `item-${Date.now()}-${index}`, // Keep existing id or create new
                nombre: item.nombre,
            }));
            await setDocumentNonBlocking(formRef, { nombre: data.nombre, items: itemsWithIds }, { merge: true });
            toast({ title: "Formulario Actualizado", description: `"${data.nombre}" ha sido actualizado.` });
        } else {
            // Create new form
            const itemsWithIds = data.items.map((item, index) => ({
                id: `item-${Date.now()}-${index}`,
                nombre: item.nombre,
            }));
            await addDocumentNonBlocking(collection(firestore, 'formularios'), { nombre: data.nombre, items: itemsWithIds });
            toast({ title: "Formulario Creado", description: `"${data.nombre}" ha sido creado exitosamente.` });
        }
        onSave();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudo guardar el formulario.",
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
                    <FormLabel>Nombre del Formulario</FormLabel>
                    <FormControl>
                        <Input placeholder="Ej: Revisión de Aulas Comunes" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Ítems a Revisar</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex items-center gap-2">
                                <FormField
                                control={form.control}
                                name={`items.${index}.nombre`}
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <Input placeholder={`Ítem #${index + 1}`} {...field} />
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
                            onClick={() => append({ nombre: "" })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Añadir Ítem
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </ScrollArea>
        
        <div className="flex justify-end gap-4 pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
            <Button type="submit">Guardar Formulario</Button>
        </div>
      </form>
    </Form>
  );
}

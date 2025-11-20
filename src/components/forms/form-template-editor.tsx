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
import { collection, doc, writeBatch, getDocs, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ItemFormulario } from "@/lib/definitions";

const itemSchema = z.object({
  id: z.string().optional(), // Keep track of existing items
  nombre: z.string().min(1, "El nombre del ítem es requerido."),
});

const formTemplateSchema = z.object({
  nombre: z.string().min(3, "El nombre debe tener al menos 3 caracteres."),
  items: z.array(itemSchema).min(1, "Debe haber al menos un ítem."),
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
  const [initialItems, setInitialItems] = useState<ItemFormulario[]>([]);


  const form = useForm<FormTemplateValues>({
    resolver: zodResolver(formTemplateSchema),
    defaultValues: {
        nombre: "",
        items: [{ nombre: "" }],
    },
  });

  useEffect(() => {
    const fetchItems = async () => {
        if (formTemplate && firestore) {
            const itemsColRef = collection(firestore, 'formularios', formTemplate.id, 'items_formulario');
            const itemsSnap = await getDocs(itemsColRef);
            const items = itemsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ItemFormulario));
            setInitialItems(items);
            form.reset({
                nombre: formTemplate.nombre,
                items: items.length > 0 ? items.map(item => ({ id: item.id, nombre: item.nombre })) : [{ nombre: "" }],
            });
        } else {
             setInitialItems([]);
             form.reset({
                nombre: "",
                items: [{ nombre: "" }],
            });
        }
    }
    fetchItems();
  }, [formTemplate, firestore, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const onSubmit = async (data: FormTemplateValues) => {
    if (!firestore) return;
    
    try {
      const batch = writeBatch(firestore);

      if (formTemplate) {
        // Update existing form
        const formRef = doc(firestore, 'formularios', formTemplate.id);
        batch.set(formRef, { nombre: data.nombre }, { merge: true });

        const itemsColRef = collection(firestore, 'formularios', formTemplate.id, 'items_formulario');

        // Logic to diff and update/create/delete items
        const newItems = data.items;
        const oldItems = initialItems;

        const newItemsMap = new Map(newItems.filter(i => i.id).map(i => [i.id, i]));
        const oldItemsMap = new Map(oldItems.map(i => [i.id, i]));

        // Delete items not in new list
        for (const oldItem of oldItems) {
            if (!newItemsMap.has(oldItem.id)) {
                batch.delete(doc(itemsColRef, oldItem.id));
            }
        }

        for (const newItem of newItems) {
            if (newItem.id) { // Existing item
                const oldItem = oldItemsMap.get(newItem.id);
                if (oldItem && oldItem.nombre !== newItem.nombre) {
                    batch.update(doc(itemsColRef, newItem.id), { nombre: newItem.nombre });
                }
            } else { // New item
                const newItemRef = doc(itemsColRef); // auto-generate ID
                batch.set(newItemRef, { nombre: newItem.nombre });
            }
        }
        
        await batch.commit();
        toast({ title: "Formulario Actualizado", description: `"${data.nombre}" ha sido actualizado.` });
      } else {
        // Create new form and its items subcollection
        const newFormRef = doc(collection(firestore, 'formularios'));
        batch.set(newFormRef, { nombre: data.nombre });

        data.items.forEach(item => {
            const newItemRef = doc(collection(newFormRef, 'items_formulario'));
            batch.set(newItemRef, { nombre: item.nombre });
        });
        await batch.commit();
        toast({ title: "Formulario Creado", description: `"${data.nombre}" ha sido creado exitosamente.` });
      }
      onSave();
    } catch (error) {
        console.error("Error saving form: ", error);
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

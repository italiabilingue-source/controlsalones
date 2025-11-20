"use client";

import { useForm } from "react-hook-form";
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { Aula, Formulario } from "@/lib/definitions";

const formSchema = z.object({
  nombreOrdenanza: z.string().min(3, "El nombre es requerido."),
  items: z.array(
    z.object({
      itemId: z.string(),
      estado: z.enum(["OK", "Mejorable", "Revisar urgente"]),
      observaciones: z.string().optional(),
    })
  ),
  comentariosGenerales: z.string().optional(),
});

type ChecklistFormValues = z.infer<typeof formSchema>;

interface ChecklistFormProps {
  aula: Aula;
  formulario: Formulario;
  onSubmit: (data: ChecklistFormValues) => void;
}

const estadoOptions = [
  { value: "OK", label: "OK", color: "bg-green-500", ringColor: "ring-green-500" },
  { value: "Mejorable", label: "Mejorable", color: "bg-yellow-500", ringColor: "ring-yellow-500" },
  { value: "Revisar urgente", label: "Revisar Urgente", color: "bg-red-500", ringColor: "ring-red-500" },
] as const;


export default function ChecklistForm({ aula, formulario, onSubmit }: ChecklistFormProps) {
  const form = useForm<ChecklistFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreOrdenanza: "",
      items: formulario.items.map((item) => ({
        itemId: item.id,
        estado: "OK",
        observaciones: "",
      })),
      comentariosGenerales: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Revisión de: {aula.nombre}</CardTitle>
            <CardDescription>
              Completando el formulario "{formulario.nombre}".
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="nombreOrdenanza"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Ordenanza</FormLabel>
                  <FormControl>
                    <Input placeholder="Escriba su nombre completo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {formulario.items.map((item, index) => (
          <FormField
            key={item.id}
            control={form.control}
            name={`items.${index}.estado`}
            render={({ field }) => (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{item.nombre}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormItem className="space-y-3">
                    <FormLabel>Estado</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                      >
                        {estadoOptions.map((option) => (
                          <FormItem key={option.value}>
                            <FormControl>
                              <RadioGroupItem value={option.value} className="sr-only" />
                            </FormControl>
                            <FormLabel
                              className={cn(
                                "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer",
                                field.value === option.value && `border-primary ring-2 ring-primary`
                              )}
                            >
                                <span className={cn("inline-block w-3 h-3 rounded-full mb-2", option.color)}></span>
                               {option.label}
                            </FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                  <FormField
                    control={form.control}
                    name={`items.${index}.observaciones`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Observaciones (Opcional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Añadir observaciones sobre el estado del ítem..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}
          />
        ))}

        <Card>
            <CardHeader>
                <CardTitle>Comentarios Generales</CardTitle>
            </CardHeader>
            <CardContent>
                <FormField
                control={form.control}
                name="comentariosGenerales"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Observaciones adicionales (Opcional)</FormLabel>
                    <FormControl>
                        <Textarea
                        placeholder="Si tienes algún comentario general sobre el aula, déjalo aquí."
                        {...field}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </CardContent>
        </Card>

        <Button type="submit" className="w-full" size="lg">Guardar Revisión</Button>
      </form>
    </Form>
  );
}

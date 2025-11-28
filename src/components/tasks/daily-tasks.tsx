"use client";

import { useState, useMemo } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where, addDoc } from 'firebase/firestore';
import type { TareaDiaria, RegistroTarea, Horario } from '@/lib/definitions';
import { format, startOfDay, endOfDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DailyTaskItem {
    id: string; // TareaDiaria ID
    nombre: string;
    horario: Horario;
    isCompleted: boolean;
    completedAt?: string; // ISO string
}

export default function DailyTasks() {
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [nombreOrdenanza, setNombreOrdenanza] = useState('');
    const [today] = useState(new Date());

    // 1. Fetch all task templates
    const tareasQuery = useMemo(() => firestore ? collection(firestore, 'tareasDiarias') : null, [firestore]);
    const { data: taskTemplates, isLoading: isLoadingTemplates } = useCollection<TareaDiaria>(tareasQuery);

    // 2. Fetch today's completed task records
    const registrosQuery = useMemo(() => {
        if (!firestore) return null;
        const start = startOfDay(today);
        const end = endOfDay(today);
        return query(
            collection(firestore, 'registrosTareas'),
            where('fechaHoraCompletada', '>=', start.toISOString()),
            where('fechaHoraCompletada', '<=', end.toISOString())
        );
    }, [firestore, today]);
    const { data: completedTasks, isLoading: isLoadingCompleted } = useCollection<RegistroTarea>(registrosQuery);

    // 3. Generate the list of daily tasks for today
    const dailyTasks = useMemo((): DailyTaskItem[] => {
        if (!taskTemplates) return [];

        const completedMap = new Map(
            completedTasks?.map(t => [`${t.tareaId}-${t.horarioProgramado}-${t.fechaProgramada}`, true])
        );

        const todayStr = format(today, 'yyyy-MM-dd');
        
        const allTasks = taskTemplates.flatMap(template => 
            template.horarios.map(horario => {
                const horarioStr = `${horario.horaInicio}-${horario.horaFin}`;
                return {
                    id: template.id,
                    nombre: template.nombre,
                    horario: horario,
                    isCompleted: completedMap.has(`${template.id}-${horarioStr}-${todayStr}`),
                }
            })
        );

        return allTasks.sort((a, b) => a.horario.horaInicio.localeCompare(b.horario.horaInicio));

    }, [taskTemplates, completedTasks, today]);

    const isLoading = isLoadingTemplates || isLoadingCompleted;

    const handleMarkAsDone = async (task: DailyTaskItem) => {
        if (!nombreOrdenanza.trim()) {
            toast({
                variant: 'destructive',
                title: 'Nombre requerido',
                description: 'Por favor, escribe tu nombre antes de marcar una tarea.',
            });
            return;
        }
        if (!firestore) return;

        try {
            const registroData: Omit<RegistroTarea, 'id'> = {
                tareaId: task.id,
                tareaNombre: task.nombre,
                horarioProgramado: `${task.horario.horaInicio}-${task.horario.horaFin}`,
                fechaProgramada: format(today, 'yyyy-MM-dd'),
                fechaHoraCompletada: new Date().toISOString(),
                nombreOrdenanza: nombreOrdenanza.trim(),
                estado: 'Realizada',
            };

            await addDoc(collection(firestore, 'registrosTareas'), registroData);
            
            toast({
                title: '¡Tarea Completada!',
                description: `"${task.nombre}" marcada como realizada.`,
            });
        } catch (error) {
            console.error("Error completing task:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'No se pudo guardar la tarea. Inténtalo de nuevo.',
            });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Tareas del Día - {format(today, 'd MMMM, yyyy')}</CardTitle>
                <CardDescription>Completa tus tareas diarias y márcalas como realizadas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="nombreOrdenanza">Tu Nombre</Label>
                    <Input 
                        id="nombreOrdenanza" 
                        type="text" 
                        placeholder="Escribe tu nombre aquí..."
                        value={nombreOrdenanza}
                        onChange={(e) => setNombreOrdenanza(e.target.value)}
                    />
                </div>

                <div className="space-y-3">
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                           <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                               <div className="space-y-1">
                                   <Skeleton className="h-5 w-40" />
                                   <Skeleton className="h-4 w-24" />
                               </div>
                               <Skeleton className="h-9 w-32" />
                           </div>
                        ))
                    ) : dailyTasks.length > 0 ? (
                        dailyTasks.map((task, index) => (
                            <div key={`${task.id}-${task.horario.horaInicio}`} className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-3 gap-3">
                                <div className="flex items-center gap-3">
                                    {task.isCompleted ? (
                                        <CheckCircle2 className="h-6 w-6 text-green-500 flex-shrink-0" />
                                    ) : (
                                        <Clock className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                                    )}
                                    <div>
                                        <p className="font-medium">{task.nombre}</p>
                                        <p className="text-sm text-muted-foreground">Horario: {task.horario.horaInicio} - {task.horario.horaFin}</p>
                                    </div>
                                </div>
                                {task.isCompleted ? (
                                    <Badge variant="secondary">Realizada</Badge>
                                ) : (
                                    <Button size="sm" onClick={() => handleMarkAsDone(task)} className='w-full sm:w-auto'>
                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                        Marcar como Realizada
                                    </Button>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 border-2 border-dashed rounded-lg">
                            <h3 className="text-lg font-medium">No hay tareas configuradas</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Un administrador necesita crear las tareas diarias.</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

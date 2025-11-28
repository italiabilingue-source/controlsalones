"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore } from "@/firebase";
import { collection, query, where, Timestamp } from "firebase/firestore";
import type { RegistroTarea } from "@/lib/definitions";
import { format, startOfDay, endOfDay, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

function TaskLogViewer() {
    const firestore = useFirestore();
    const [date, setDate] = useState<Date>(new Date());

    const start = startOfDay(date);
    const end = endOfDay(date);

    const registrosQuery = useMemo(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'registrosTareas'),
            where('fechaHoraCompletada', '>=', start.toISOString()),
            where('fechaHoraCompletada', '<=', end.toISOString())
        );
    }, [firestore, start, end]);

    const { data: taskLogs, isLoading } = useCollection<RegistroTarea>(registrosQuery);

    const sortedLogs = useMemo(() => {
        if (!taskLogs) return [];
        return taskLogs.sort((a, b) => a.fechaHoraCompletada.localeCompare(b.fechaHoraCompletada));
    }, [taskLogs]);

    const getStatus = (log: RegistroTarea) => {
        // The scheduled time is the start of the range
        const scheduledTimeStr = log.horarioProgramado.split('-')[0];
        const scheduledDateTime = parse(`${log.fechaProgramada} ${scheduledTimeStr}`, 'yyyy-MM-dd HH:mm', new Date());
        const completedDateTime = new Date(log.fechaHoraCompletada);
        
        // Add a 15-minute grace period to the scheduled start time
        const gracePeriodInMinutes = 15;
        const isOnTime = completedDateTime <= new Date(scheduledDateTime.getTime() + gracePeriodInMinutes * 60000);

        return isOnTime 
            ? { label: 'A tiempo', color: 'bg-green-500', icon: CheckCircle } 
            : { label: 'Tarde', color: 'bg-yellow-500', icon: AlertCircle };
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Registros de Tareas</CardTitle>
                        <CardDescription>
                            Mostrando tareas completadas para: {format(date, "d 'de' MMMM, yyyy", { locale: es })}
                        </CardDescription>
                    </div>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full sm:w-[240px] justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(d) => d && setDate(d)}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tarea</TableHead>
                                <TableHead>Ordenanza</TableHead>
                                <TableHead>Horario Programado</TableHead>
                                <TableHead>Hora de Finalización</TableHead>
                                <TableHead>Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                    </TableRow>
                                ))
                            ) : sortedLogs.length > 0 ? (
                                sortedLogs.map((log) => {
                                    const status = getStatus(log);
                                    return (
                                        <TableRow key={log.id}>
                                            <TableCell className="font-medium">{log.tareaNombre}</TableCell>
                                            <TableCell>{log.nombreOrdenanza}</TableCell>
                                            <TableCell>{log.horarioProgramado}</TableCell>
                                            <TableCell>{format(new Date(log.fechaHoraCompletada), 'HH:mm:ss')}</TableCell>
                                            <TableCell>
                                                <Badge className={cn("text-white", status.color)}>
                                                    <status.icon className="mr-1 h-3 w-3" />
                                                    {status.label}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No hay tareas registradas para esta fecha.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}


export default function TasksLogPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
        <div>
            <h1 className="text-3xl font-bold font-headline tracking-tight">Historial de Tareas Diarias</h1>
            <p className="text-muted-foreground">Supervisa las tareas completadas por los ordenanzas cada día.</p>
        </div>
        <TaskLogViewer />
    </div>
  );
}

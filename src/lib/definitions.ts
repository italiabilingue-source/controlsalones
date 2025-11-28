import { Timestamp } from "firebase/firestore";

export type Role = 'admin' | 'janitor' | 'technician';

export type User = {
  id: string;
  name: string;
  role: Role;
  avatarUrl: string;
};

// Represents an item within a form template, like "Ventilador" or "Luz"
export type ItemFormulario = {
  id: string;
  nombre: string;
  formularioId: string;
};

// Represents a configurable form template created by an admin
export type Formulario = {
  id: string;
  nombre: string;
  items: ItemFormulario[];
};

export type Aula = {
  id: string;
  nombre: string;
};

export type AsignacionFormularioAula = {
    id: string;
    aulaId: string;
    formularioId: string;
}

// The status options for a checklist item
export type EstadoItemRevision = 'OK' | 'Mejorable' | 'Revisar urgente';
export type RepairItemStatus = 'Pendiente' | 'Reparado' | 'No Resuelto';

// Represents the state of a single reviewed item in a submission
export type ItemRevision = {
  itemId: string; // Corresponds to ItemFormulario.id
  itemNombre: string; // Denormalized name for easier display
  estado: EstadoItemRevision;
  observaciones: string;
};

// Represents a full checklist submission by a janitor
export type RevisionAula = {
  id: string;
  asignacionFormularioAulaId: string; // Link to the assignment
  aulaId: string; // Denormalized for easier querying
  aulaNombre: string; // Denormalized for easier querying
  formularioId: string; // Denormalized for easier querying
  formularioNombre: string; // Denormalized for easier querying
  nombreOrdenanza: string; // Name of the person who filled the form
  fechaHora: string; // ISO date string
  items: ItemRevision[];
  comentariosGenerales: string;
};


export type ReporteReparacion = {
  id: string;
  revisionAulaId: string;
  fechaGeneracion: string;
  itemFormularioId: string;
  itemNombre: string;
  aulaId: string;
  aulaNombre: string;
  observaciones: string;
  estado: 'No resuelto' | 'Reparado';
};

export type Intervention = {
  id: string;
  reportId: string;
  technicianId: string;
  timestamp: string;
  notes: string;
  itemUpdates: {
    itemId: string;
    newStatus: RepairItemStatus;
  }[];
};

// New types for Daily Tasks Module

// Represents a time range for a task
export type Horario = {
    horaInicio: string; // "HH:mm"
    horaFin: string;    // "HH:mm"
}

// Represents a daily task template created by an admin
export type TareaDiaria = {
  id: string;
  nombre: string;
  horarios: Horario[];
};

// Represents a log entry when a janitor completes a specific task instance
export type RegistroTarea = {
  id: string;
  tareaId: string;
  tareaNombre: string; // Denormalized
  horarioProgramado: string; // e.g., "08:00-09:00"
  fechaProgramada: string; // e.g., "2024-07-30" (YYYY-MM-DD)
  fechaHoraCompletada: string; // ISO timestamp
  nombreOrdenanza: string;
  estado: 'Realizada';
};

// Represents the end-of-day report submitted by a janitor
export type CierreDiario = {
  id: string;
  fecha: string; // YYYY-MM-DD
  fechaHoraEnvio: string; // ISO timestamp
  nombreOrdenanza: string;
  tareasRealizadas: number;
  tareasPendientes: number;
  observaciones: string;
};

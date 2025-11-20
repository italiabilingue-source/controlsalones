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
  opcionesEstado: string[];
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
  observaciones?: string;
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
  comentariosGenerales?: string; // Renamed from 'comentarios' for clarity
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

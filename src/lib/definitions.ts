import { Timestamp } from "firebase/firestore";

export type Role = 'admin' | 'janitor' | 'technician';

export type User = {
  id: string;
  name: string;
  role: Role;
  avatarUrl: string;
};

export type FormItem = {
  id: string;
  label: string;
  icon: string; // Corresponds to a key in lib/icons
};

export type FormTemplate = {
  id: string;
  name: string;
  items: FormItem[];
};

export type Classroom = {
  id: string;
  name: string;
  assignedFormId: string | null;
};

export type ChecklistItemStatus = 'Funciona' | 'No Funciona';
export type RepairItemStatus = 'Pendiente' | 'Reparado' | 'No Resuelto';

export type ChecklistItem = {
  itemId: string;
  status: ChecklistItemStatus;
  comment?: string;
};

export type Checklist = {
  id:string;
  classroomId: string;
  formId: string;
  userId: string; // Janitor's ID
  createdAt: string; // ISO date string
  items: ChecklistItem[];
};

export type ReporteReparacion = {
  id: string;
  revisionAulaId: string;
  fechaGeneracion: string; // Consider using Firestore Timestamp for dates
  itemFormularioId: string;
  estado: 'No resuelto' | 'Reparado';
};

export type Aula = {
  id: string;
  nombre: string;
  descripcion?: string;
}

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

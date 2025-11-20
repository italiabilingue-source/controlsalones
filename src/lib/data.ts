import type { User, Classroom, FormTemplate, RepairReport, Checklist } from '@/lib/definitions';

// This is now mock data for the user switcher, not for authentication
export const USERS_MOCK: User[] = [
  { id: 'user-1', name: 'Alicia Rodríguez', role: 'admin', avatarUrl: 'https://i.pravatar.cc/150?u=admin' },
  { id: 'user-2', name: 'Roberto Gómez', role: 'janitor', avatarUrl: 'https://i.pravatar.cc/150?u=janitor' },
  { id: 'user-3', name: 'Carlos Ponce', role: 'technician', avatarUrl: 'https://i.pravatar.cc/150?u=technician' },
];

// The following data will be seeded into Firestore, but kept here for reference
// during development if needed. In a production app, you might remove this.

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: 'form-1',
    name: 'Revisión Estándar de Aula',
    items: [
      { id: 'item-1', label: 'Luces', icon: 'Lightbulb' },
      { id: 'item-2', label: 'Ventanas', icon: 'RectangleHorizontal' },
      { id: 'item-3', label: 'Puerta', icon: 'DoorOpen' },
      { id: 'item-4', label: 'Proyector', icon: 'Projector' },
      { id: 'item-5', label: 'Pizarra', icon: 'Presentation' },
    ],
  },
  {
    id: 'form-2',
    name: 'Revisión Laboratorio',
    items: [
      { id: 'item-1', label: 'Luces', icon: 'Lightbulb' },
      { id: 'item-2', label: 'Ventanas', icon: 'RectangleHorizontal' },
      { id: 'item-6', label: 'Grifos de Agua', icon: 'Droplets' },
      { id: 'item-7', label: 'Salidas de Gas', icon: 'Flame' },
      { id: 'item-8', label: 'Equipos de Cómputo', icon: 'Computer' },
    ],
  },
];

export const CLASSROOMS: Classroom[] = [
  { id: 'class-101', name: 'Aula 101', assignedFormId: 'form-1' },
  { id: 'class-102', name: 'Aula 102', assignedFormId: 'form-1' },
  { id: 'class-201', name: 'Laboratorio de Química', assignedFormId: 'form-2' },
  { id: 'class-202', name: 'Sala de Cómputo A', assignedFormId: 'form-2' },
  { id: 'class-301', name: 'Auditorio', assignedFormId: null },
];

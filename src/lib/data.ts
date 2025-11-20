import type { User, Classroom, FormTemplate, RepairReport, Checklist } from '@/lib/definitions';

export const USERS: User[] = [
  { id: 'user-1', name: 'Alicia Rodríguez', role: 'admin', avatarUrl: 'https://i.pravatar.cc/150?u=admin' },
  { id: 'user-2', name: 'Roberto Gómez', role: 'janitor', avatarUrl: 'https://i.pravatar.cc/150?u=janitor' },
  { id: 'user-3', name: 'Carlos Ponce', role: 'technician', avatarUrl: 'https://i.pravatar.cc/150?u=technician' },
];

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

export const CHECKLISTS: Checklist[] = [
  {
    id: 'check-1',
    classroomId: 'class-101',
    formId: 'form-1',
    userId: 'user-2',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { itemId: 'item-1', status: 'Funciona' },
      { itemId: 'item-2', status: 'Funciona' },
      { itemId: 'item-3', status: 'No Funciona', comment: 'La cerradura está atascada.' },
      { itemId: 'item-4', status: 'Funciona' },
      { itemId: 'item-5', status: 'Funciona' },
    ],
  },
];

export const REPAIR_REPORTS: RepairReport[] = [
  {
    id: 'report-1',
    checklistId: 'check-1',
    classroomId: 'class-101',
    technicianId: 'user-3',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { itemId: 'item-3', status: 'Pendiente', technicianComment: '' },
    ],
  },
  {
    id: 'report-2',
    checklistId: 'check-2',
    classroomId: 'class-201',
    technicianId: 'user-3',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
        { itemId: 'item-7', status: 'Reparado', technicianComment: 'Se cambió la válvula.', repairedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
    ]
  },
  {
    id: 'report-3',
    checklistId: 'check-3',
    classroomId: 'class-102',
    technicianId: null,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
        { itemId: 'item-4', status: 'No Resuelto', technicianComment: 'Requiere cambio de lámpara, no hay en stock.' },
    ]
  }
];

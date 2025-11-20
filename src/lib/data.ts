import type { User, FormTemplate, Classroom } from '@/lib/definitions';

// This is now mock data for the user switcher, not for authentication
export const USERS_MOCK: User[] = [
  { id: 'user-1', name: 'Alicia Rodríguez', role: 'admin', avatarUrl: 'https://i.pravatar.cc/150?u=admin' },
  { id: 'user-2', name: 'Roberto Gómez', role: 'janitor', avatarUrl: 'https://i.pravatar.cc/150?u=janitor' },
  { id: 'user-3', name: 'Carlos Ponce', role: 'technician', avatarUrl: 'https://i.pravatar.cc/150?u=technician' },
];

// The following data will be seeded into Firestore, but kept here for reference
// during development if needed. In a production app, you might remove this.
// These are not used anymore as data is fetched from firestore
export const FORM_TEMPLATES: FormTemplate[] = [];

export const CLASSROOMS: Classroom[] = [];

/** Rol del miembro en la academia */
export type TenantRole = 'owner' | 'mentor' | 'tutor' | 'admin';

/** Permisos por rol (tutor/admin no ven facturación) */
export const ROLE_PERMISSIONS: Record<TenantRole, string[]> = {
  owner: ['*'], // Acceso total
  mentor: ['estudiantes', 'dashboard', 'progreso', 'comunidad', 'clase', 'nuevo-alumno'],
  tutor: ['estudiantes', 'dashboard', 'progreso', 'comunidad', 'clase'],
  admin: ['estudiantes', 'dashboard', 'nuevo-alumno'],
};

/** Programa o nivel con acceso independiente */
export interface Programa {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  duracionSemanas: number;
  precio?: number;
  activo: boolean;
  orden: number;
}

/** Miembro del equipo con rol y permisos */
export interface TeamMember {
  id: number;
  nombre: string;
  email: string;
  avatar: string;
  rol: TenantRole;
  activo: boolean;
  fechaAlta: string;
}

/** Branding personalizado de la academia */
export interface Branding {
  logoUrl: string;
  nombreAcademia: string;
  colores: {
    primary: string;
    secondary?: string;
    accent?: string;
  };
  dominio: string; // ej: academia.tu-mentor.com
  /** URL del iframe de Google Calendar (Integrar calendario) */
  googleCalendarEmbedUrl?: string;
}

/** Tenant (Academia) - configuración del dueño */
export interface Tenant {
  id: number;
  nombre: string;
  slug: string;
  branding: Branding;
  programas: Programa[];
  equipo: TeamMember[];
  ownerId: number;
}

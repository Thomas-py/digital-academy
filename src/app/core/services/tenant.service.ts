import { Injectable, signal, computed } from '@angular/core';
import type { Tenant, Programa, TeamMember, Branding, TenantRole } from '../models/tenant.models';
import { ROLE_PERMISSIONS } from '../models/tenant.models';

const STORAGE_KEY = 'academyTenant';

const DEFAULT_TENANT: Tenant = {
  id: 1,
  nombre: 'Academia Demo',
  slug: 'demo',
  ownerId: 1,
  branding: {
    logoUrl: '',
    nombreAcademia: 'AcademyOS',
    colores: { primary: '#2563eb', secondary: '#64748b', accent: '#10b981' },
    dominio: 'academia.localhost',
    googleCalendarEmbedUrl: 'https://calendar.google.com/calendar/embed?src=f160d489e2213a45355f7e1ffeefee33bad0a9358664882fb7be2aa8e999214c%40group.calendar.google.com&ctz=America%2FArgentina%2FBuenos_Aires',
  },
  programas: [
    { id: 1, nombre: 'Lanzamiento Digital Pro', slug: 'lanzamiento-pro', descripcion: 'Programa completo', duracionSemanas: 8, activo: true, orden: 1 },
    { id: 2, nombre: 'Mastermind VIP', slug: 'mastermind-vip', descripcion: 'Nivel avanzado', duracionSemanas: 12, activo: true, orden: 2 },
    { id: 3, nombre: 'Nivel Inicial', slug: 'nivel-inicial', descripcion: 'Introductorio', duracionSemanas: 4, activo: true, orden: 3 },
  ],
  equipo: [
    { id: 1, nombre: 'Santiago Morales', email: 'mentor@academia.com', avatar: 'SM', rol: 'owner', activo: true, fechaAlta: '2024-01-15' },
    { id: 2, nombre: 'Lucía Fernández', email: 'lucia@academia.com', avatar: 'LF', rol: 'mentor', activo: true, fechaAlta: '2024-03-01' },
    { id: 3, nombre: 'Pedro García', email: 'pedro@academia.com', avatar: 'PG', rol: 'tutor', activo: true, fechaAlta: '2024-04-10' },
  ],
};

@Injectable({ providedIn: 'root' })
export class TenantService {
  private tenantSignal = signal<Tenant>(this.loadTenant());

  tenant = this.tenantSignal.asReadonly();
  programas = computed(() => this.tenantSignal().programas.filter((p) => p.activo));
  equipo = computed(() => this.tenantSignal().equipo.filter((m) => m.activo));
  branding = computed(() => this.tenantSignal().branding);

  constructor() {}

  private loadTenant(): Tenant {
    if (typeof window === 'undefined') return DEFAULT_TENANT;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return { ...DEFAULT_TENANT, ...JSON.parse(stored) };
      } catch {
        return DEFAULT_TENANT;
      }
    }
    return DEFAULT_TENANT;
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tenantSignal()));
  }

  updateBranding(branding: Partial<Branding>): void {
    this.tenantSignal.update((t) => ({
      ...t,
      branding: { ...t.branding, ...branding },
    }));
    this.save();
    this.applyBranding();
  }

  addPrograma(p: Omit<Programa, 'id' | 'slug' | 'orden'>): Programa {
    const tenant = this.tenantSignal();
    const maxId = Math.max(0, ...tenant.programas.map((x) => x.id));
    const slug = p.nombre.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const nuevo: Programa = {
      ...p,
      id: maxId + 1,
      slug,
      activo: p.activo ?? true,
      orden: tenant.programas.length + 1,
    };
    this.tenantSignal.update((t) => ({
      ...t,
      programas: [...t.programas, nuevo],
    }));
    this.save();
    return nuevo;
  }

  updatePrograma(id: number, p: Partial<Programa>): void {
    this.tenantSignal.update((t) => ({
      ...t,
      programas: t.programas.map((x) => (x.id === id ? { ...x, ...p } : x)),
    }));
    this.save();
  }

  removePrograma(id: number): void {
    this.tenantSignal.update((t) => ({
      ...t,
      programas: t.programas.filter((x) => x.id !== id),
    }));
    this.save();
  }

  addMiembro(m: Omit<TeamMember, 'id' | 'fechaAlta'>): TeamMember {
    const tenant = this.tenantSignal();
    const maxId = Math.max(0, ...tenant.equipo.map((x) => x.id));
    const nuevo: TeamMember = {
      ...m,
      id: maxId + 1,
      fechaAlta: new Date().toISOString().slice(0, 10),
    };
    this.tenantSignal.update((t) => ({
      ...t,
      equipo: [...t.equipo, nuevo],
    }));
    this.save();
    return nuevo;
  }

  updateMiembro(id: number, m: Partial<TeamMember>): void {
    this.tenantSignal.update((t) => ({
      ...t,
      equipo: t.equipo.map((x) => (x.id === id ? { ...x, ...m } : x)),
    }));
    this.save();
  }

  removeMiembro(id: number): void {
    this.tenantSignal.update((t) => ({
      ...t,
      equipo: t.equipo.filter((x) => x.id !== id),
    }));
    this.save();
  }

  canAccess(userRole: TenantRole | undefined, permission: string): boolean {
    if (!userRole) return false;
    const perms = ROLE_PERMISSIONS[userRole];
    if (!perms) return false;
    return perms.includes('*') || perms.includes(permission);
  }

  /** Aplica las variables CSS del branding al documento */
  applyBranding(): void {
    const b = this.tenantSignal().branding;
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (b.colores.primary) root.style.setProperty('--primary', b.colores.primary);
    if (b.colores.secondary) root.style.setProperty('--muted-foreground', b.colores.secondary);
    if (b.colores.accent) root.style.setProperty('--accent', b.colores.accent);
  }
}

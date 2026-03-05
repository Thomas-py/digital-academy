import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Panel de Administración</h1>
        <p class="text-sm text-muted-foreground mt-1">{{ tenant.tenant().branding.nombreAcademia }}</p>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <a routerLink="/admin/programas" class="rounded-xl border border-border bg-card p-6 hover:border-primary/40 hover:bg-primary/5 transition-colors block">
          <span class="text-3xl mb-3 block">📚</span>
          <h3 class="font-semibold">Programas y Niveles</h3>
          <p class="text-sm text-muted-foreground mt-1">{{ tenant.programas().length }} programa(s) activos</p>
        </a>
        <a routerLink="/admin/equipo" class="rounded-xl border border-border bg-card p-6 hover:border-primary/40 hover:bg-primary/5 transition-colors block">
          <span class="text-3xl mb-3 block">👥</span>
          <h3 class="font-semibold">Gestor de Equipo</h3>
          <p class="text-sm text-muted-foreground mt-1">{{ tenant.equipo().length }} miembro(s)</p>
        </a>
        <a routerLink="/admin/branding" class="rounded-xl border border-border bg-card p-6 hover:border-primary/40 hover:bg-primary/5 transition-colors block">
          <span class="text-3xl mb-3 block">🎨</span>
          <h3 class="font-semibold">Custom Branding</h3>
          <p class="text-sm text-muted-foreground mt-1">Logo, colores y dominio</p>
        </a>
      </div>

      <div class="rounded-xl border border-border bg-card p-6">
        <h3 class="font-semibold mb-4">Roles y permisos</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead><tr class="border-b"><th class="text-left py-2">Rol</th><th class="text-left py-2">Descripción</th><th class="text-left py-2">Permisos</th></tr></thead>
            <tbody>
              <tr class="border-b"><td class="py-3 font-medium">Owner</td><td class="text-muted-foreground">Dueño de la academia</td><td class="text-muted-foreground">Acceso total</td></tr>
              <tr class="border-b"><td class="py-3 font-medium">Mentor</td><td class="text-muted-foreground">Mentor principal</td><td class="text-muted-foreground">Estudiantes, Dashboard, contenido (sin facturación)</td></tr>
              <tr class="border-b"><td class="py-3 font-medium">Tutor</td><td class="text-muted-foreground">Soporte pedagógico</td><td class="text-muted-foreground">Estudiantes, progreso, comunidad (sin facturación)</td></tr>
              <tr class="border-b"><td class="py-3 font-medium">Admin</td><td class="text-muted-foreground">Administrativo</td><td class="text-muted-foreground">Alta de alumnos, CRM (sin contenido)</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent {
  constructor(public tenant: TenantService, public auth: AuthService) {}
}

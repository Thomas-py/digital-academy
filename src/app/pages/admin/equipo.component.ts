import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';
import { ROLE_PERMISSIONS } from '../../core/models/tenant.models';
import type { TeamMember, TenantRole } from '../../core/models/tenant.models';

const ROL_LABELS: Record<TenantRole, string> = {
  owner: 'Dueño',
  mentor: 'Mentor',
  tutor: 'Tutor',
  admin: 'Administrativo',
};

@Component({
  selector: 'app-equipo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex items-center gap-3 mb-2">
        <a routerLink="/admin" class="text-sm text-muted-foreground hover:text-foreground">← Panel Admin</a>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Gestor de Equipo</h1>
          <p class="text-sm text-muted-foreground">Añadí mentores, tutores o administrativos con permisos limitados</p>
        </div>
        <button (click)="showForm.set(true)" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Añadir miembro</button>
      </div>

      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-muted/30"><tr><th class="px-5 py-3 text-left">Miembro</th><th class="px-5 py-3 text-left">Email</th><th class="px-5 py-3 text-left">Rol</th><th class="px-5 py-3 text-left">Permisos</th><th class="px-5 py-3 text-right">Acciones</th></tr></thead>
          <tbody>
            @for (m of tenant.tenant().equipo; track m.id) {
              <tr class="border-t border-border hover:bg-secondary/30">
                <td class="px-5 py-4"><div class="flex items-center gap-3"><div class="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">{{ m.avatar }}</div>{{ m.nombre }}</div></td>
                <td class="px-5 py-4 text-muted-foreground">{{ m.email }}</td>
                <td class="px-5 py-4"><span class="rounded-full px-2 py-0.5 text-xs" [ngClass]="rolClass(m.rol)">{{ ROL_LABELS[m.rol] }}</span></td>
                <td class="px-5 py-4 text-muted-foreground text-xs">{{ permSummary(m.rol) }}</td>
                <td class="px-5 py-4 text-right">
                  @if (m.rol !== 'owner') {
                    <button (click)="edit(m)" class="text-primary hover:underline mr-2">Editar</button>
                    <button (click)="remove(m.id)" class="text-destructive hover:underline">Eliminar</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (showForm()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div class="rounded-xl border border-border bg-card p-6 max-w-md w-full">
            <h3 class="text-lg font-bold mb-4">{{ editing() ? 'Editar miembro' : 'Añadir miembro' }}</h3>
            <form (ngSubmit)="save()" class="space-y-4">
              <div><label class="block text-sm font-medium mb-2">Nombre *</label><input type="text" [(ngModel)]="form.nombre" name="nombre" required class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div><label class="block text-sm font-medium mb-2">Email *</label><input type="email" [(ngModel)]="form.email" name="email" required class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div><label class="block text-sm font-medium mb-2">Iniciales (avatar)</label><input type="text" [(ngModel)]="form.avatar" name="avatar" maxlength="2" placeholder="LF" class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div><label class="block text-sm font-medium mb-2">Rol</label><select [(ngModel)]="form.rol" name="rol" class="w-full rounded-lg border border-border px-4 py-2"><option value="mentor">Mentor</option><option value="tutor">Tutor</option><option value="admin">Administrativo</option></select></div>
              <div class="flex gap-3 pt-4">
                <button type="button" (click)="cancel()" class="flex-1 rounded-lg border py-2">Cancelar</button>
                <button type="submit" class="flex-1 rounded-lg bg-primary py-2 text-primary-foreground">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class EquipoComponent {
  ROL_LABELS = ROL_LABELS;
  showForm = signal(false);
  editing = signal<TeamMember | null>(null);
  form = { nombre: '', email: '', avatar: '', rol: 'mentor' as TenantRole, activo: true };

  constructor(public tenant: TenantService) {}

  rolClass(rol: TenantRole): string {
    const map: Record<TenantRole, string> = { owner: 'bg-primary/10 text-primary', mentor: 'bg-accent text-accent-foreground', tutor: 'bg-info/10 text-info', admin: 'bg-muted text-muted-foreground' };
    return map[rol] ?? '';
  }

  permSummary(rol: TenantRole): string {
    if (rol === 'owner') return 'Todo';
    const perms = ROLE_PERMISSIONS[rol];
    return perms?.slice(0, 3).join(', ') ?? '';
  }

  edit(m: TeamMember): void {
    if (m.rol === 'owner') return;
    this.editing.set(m);
    this.form = { nombre: m.nombre, email: m.email, avatar: m.avatar, rol: m.rol, activo: m.activo };
    this.showForm.set(true);
  }

  cancel(): void {
    this.showForm.set(false);
    this.editing.set(null);
    this.form = { nombre: '', email: '', avatar: '', rol: 'mentor', activo: true };
  }

  save(): void {
    const e = this.editing();
    const avatar = (this.form.avatar || this.form.nombre.slice(0, 2)).toUpperCase();
    if (e) {
      this.tenant.updateMiembro(e.id, { ...this.form, avatar });
    } else {
      this.tenant.addMiembro({ ...this.form, avatar });
    }
    this.cancel();
  }

  remove(id: number): void {
    if (confirm('¿Eliminar este miembro del equipo?')) this.tenant.removeMiembro(id);
  }
}

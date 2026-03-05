import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';
import type { Programa } from '../../core/models/tenant.models';

@Component({
  selector: 'app-programas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex items-center gap-3 mb-2">
        <a routerLink="/admin" class="text-sm text-muted-foreground hover:text-foreground">← Panel Admin</a>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Programas y Niveles</h1>
          <p class="text-sm text-muted-foreground">Multi-mentoría: crea programas con accesos independientes</p>
        </div>
        <button (click)="showForm.set(true)" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Nuevo programa</button>
      </div>

      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-muted/30"><tr><th class="px-5 py-3 text-left">Nombre</th><th class="px-5 py-3 text-left">Slug</th><th class="px-5 py-3 text-left">Duración</th><th class="px-5 py-3 text-left">Estado</th><th class="px-5 py-3 text-right">Acciones</th></tr></thead>
          <tbody>
            @for (p of tenant.tenant().programas; track p.id) {
              <tr class="border-t border-border hover:bg-secondary/30">
                <td class="px-5 py-4 font-medium">{{ p.nombre }}</td>
                <td class="px-5 py-4 text-muted-foreground">{{ p.slug }}</td>
                <td class="px-5 py-4">{{ p.duracionSemanas }} semanas</td>
                <td class="px-5 py-4"><span class="rounded-full px-2 py-0.5 text-xs" [ngClass]="p.activo?'bg-success/10 text-success':'bg-muted text-muted-foreground'">{{ p.activo ? 'Activo' : 'Inactivo' }}</span></td>
                <td class="px-5 py-4 text-right">
                  <button (click)="edit(p)" class="text-primary hover:underline mr-2">Editar</button>
                  @if (tenant.tenant().programas.length > 1) {
                    <button (click)="remove(p.id)" class="text-destructive hover:underline">Eliminar</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (showForm()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div class="rounded-xl border border-border bg-card p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 class="text-lg font-bold mb-4">{{ editing() ? 'Editar programa' : 'Nuevo programa' }}</h3>
            <form (ngSubmit)="save()" class="space-y-4">
              <div><label class="block text-sm font-medium mb-2">Nombre *</label><input type="text" [(ngModel)]="form.nombre" name="nombre" required class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div><label class="block text-sm font-medium mb-2">Descripción</label><textarea [(ngModel)]="form.descripcion" name="descripcion" rows="2" class="w-full rounded-lg border border-border px-4 py-2"></textarea></div>
              <div><label class="block text-sm font-medium mb-2">Duración (semanas)</label><input type="number" [(ngModel)]="form.duracionSemanas" name="duracionSemanas" min="1" class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div><label class="block text-sm font-medium mb-2">Precio (opcional)</label><input type="number" [(ngModel)]="form.precio" name="precio" min="0" step="0.01" class="w-full rounded-lg border border-border px-4 py-2"></div>
              <div class="flex gap-2"><label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="form.activo" name="activo"> Activo</label></div>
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
export class ProgramasComponent {
  showForm = signal(false);
  editing = signal<Programa | null>(null);
  form = { nombre: '', descripcion: '', duracionSemanas: 8, precio: undefined as number | undefined, activo: true };

  constructor(public tenant: TenantService) {}

  edit(p: Programa): void {
    this.editing.set(p);
    this.form = { nombre: p.nombre, descripcion: p.descripcion, duracionSemanas: p.duracionSemanas, precio: p.precio, activo: p.activo };
    this.showForm.set(true);
  }

  cancel(): void {
    this.showForm.set(false);
    this.editing.set(null);
    this.form = { nombre: '', descripcion: '', duracionSemanas: 8, precio: undefined, activo: true };
  }

  save(): void {
    const e = this.editing();
    if (e) {
      this.tenant.updatePrograma(e.id, { ...this.form });
    } else {
      this.tenant.addPrograma({ ...this.form });
    }
    this.cancel();
  }

  remove(id: number): void {
    if (confirm('¿Eliminar este programa?')) this.tenant.removePrograma(id);
  }
}

import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { ProximoPaso, Tarea, Alumno } from '../../core/models/academy.models';

type Tab = 'pasos' | 'tareas';
type Urgencia = 'urgente' | 'alta' | 'normal';

interface DeleteTarget {
  tipo: 'paso' | 'tarea';
  alumnoId: number;
  id: number;
  label: string;
}

@Component({
  selector: 'app-asignar-tareas',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold">Asignar tareas</h1>
        <p class="text-sm text-muted-foreground mt-1">Asigná pasos rápidos o tareas formales con entregable a tus alumnos</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 rounded-xl bg-muted/40 p-1 w-fit">
        <button
          (click)="tab.set('pasos')"
          [class]="tab() === 'pasos' ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'"
          class="rounded-lg px-4 py-2 text-sm font-medium transition-all">
          Próximos Pasos
        </button>
        <button
          (click)="tab.set('tareas')"
          [class]="tab() === 'tareas' ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'"
          class="rounded-lg px-4 py-2 text-sm font-medium transition-all">
          Tareas Formales
        </button>
      </div>

      <!-- ── TAB: PRÓXIMOS PASOS ─────────────────────────────────────── -->
      @if (tab() === 'pasos') {

        <div class="rounded-xl border border-border bg-card p-6">
          <h2 class="font-semibold mb-1">Nueva tarea rápida</h2>
          <p class="text-xs text-muted-foreground mb-4">Para checklists y acciones simples sin entregable formal</p>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Tarea *</label>
              <input
                [(ngModel)]="pasoForm.tarea"
                type="text"
                placeholder="Ej: Completar ejercicio de nicho"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Módulo</label>
              <input
                [(ngModel)]="pasoForm.modulo"
                type="text"
                placeholder="Ej: Módulo 1"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Urgencia</label>
              <select [(ngModel)]="pasoForm.urgencia" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Link de documento (opcional)</label>
              <input
                [(ngModel)]="pasoForm.link"
                type="url"
                placeholder="https://..."
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Descripción (opcional)</label>
              <input
                [(ngModel)]="pasoForm.descripcion"
                type="text"
                placeholder="Instrucciones adicionales..."
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <!-- Alumno selector -->
          <div class="mt-4">
            <label class="block text-xs font-medium text-muted-foreground mb-2">Asignar a</label>
            <div class="flex flex-wrap gap-2">
              @for (a of academy.alumnos; track a.id) {
                <button
                  type="button"
                  (click)="toggleAlumno(a.id)"
                  [class.ring-2]="alumnosSelected().includes(a.id)"
                  [class.ring-primary]="alumnosSelected().includes(a.id)"
                  class="rounded-full px-3 py-1.5 text-sm border border-border hover:bg-secondary transition-colors flex items-center gap-2"
                >
                  <span class="h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" [style.background]="a.color">{{ a.avatar }}</span>
                  {{ a.nombre }}
                </button>
              }
            </div>
          </div>
          @if (errorPaso()) {
            <p class="text-xs text-destructive mt-2">{{ errorPaso() }}</p>
          }
          <div class="mt-4 flex justify-end">
            <button
              (click)="asignarPaso()"
              [disabled]="!pasoForm.tarea.trim() || alumnosSelected().length === 0"
              class="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Asignar a {{ alumnosSelected().length || '' }} alumno{{ alumnosSelected().length !== 1 ? 's' : '' }}
            </button>
          </div>
        </div>

        <!-- Lista de próximos pasos por alumno -->
        <div class="rounded-xl border border-border bg-card overflow-hidden">
          <div class="px-5 py-4 border-b border-border flex items-center justify-between">
            <p class="font-semibold">Pasos asignados</p>
            <span class="text-xs text-muted-foreground">{{ totalPasos() }} total</span>
          </div>
          <div class="divide-y divide-border">
            @for (a of alumnosConPasos(); track a.id) {
              <div class="p-4">
                <div class="flex items-center gap-2 mb-3">
                  <span class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white" [style.background]="a.color">{{ a.avatar }}</span>
                  <span class="font-medium text-sm">{{ a.nombre }}</span>
                  <span class="text-xs text-muted-foreground">({{ a.proximosPasos.length }})</span>
                  <a [routerLink]="['/estudiantes', a.id]" class="ml-auto text-xs text-primary hover:underline">Ver perfil →</a>
                </div>
                <ul class="space-y-2">
                  @for (p of a.proximosPasos; track p.id) {
                    <li class="flex items-center gap-3 text-sm rounded-lg px-3 py-2 hover:bg-secondary/30 transition-colors"
                      [class.opacity-60]="p.completado">
                      <span [class]="urgenciaClass(p.urgencia)" class="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase shrink-0">
                        {{ p.urgencia ?? 'normal' }}
                      </span>
                      <span [class.line-through]="p.completado" class="flex-1">{{ p.tarea }}</span>
                      @if (p.modulo) { <span class="text-xs text-muted-foreground">{{ p.modulo }}</span> }
                      @if (p.link) {
                        <a [href]="p.link" target="_blank" class="text-primary hover:underline text-xs shrink-0">Doc →</a>
                      }
                      <span class="text-xs shrink-0" [class]="p.completado ? 'text-success' : 'text-muted-foreground'">
                        {{ p.completado ? '✓ Completado' : 'Pendiente' }}
                      </span>
                      <button
                        (click)="confirmarEliminar({ tipo: 'paso', alumnoId: a.id, id: p.id, label: p.tarea })"
                        class="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                        title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </li>
                  }
                </ul>
              </div>
            }
            @if (alumnosConPasos().length === 0) {
              <div class="px-5 py-8 text-center text-sm text-muted-foreground">
                No hay pasos asignados. Creá uno arriba.
              </div>
            }
          </div>
        </div>
      }

      <!-- ── TAB: TAREAS FORMALES ────────────────────────────────────── -->
      @if (tab() === 'tareas') {

        <div class="rounded-xl border border-border bg-card p-6">
          <h2 class="font-semibold mb-1">Nueva tarea formal</h2>
          <p class="text-xs text-muted-foreground mb-4">Con consigna detallada y entregable — el alumno deberá subir un link de entrega</p>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Título de la tarea *</label>
              <input
                [(ngModel)]="tareaForm.titulo"
                type="text"
                placeholder="Ej: Definí tu avatar de cliente ideal"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Módulo</label>
              <input
                [(ngModel)]="tareaForm.modulo"
                type="text"
                placeholder="Ej: Módulo 2 – Nicho"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Instrucciones / Consigna</label>
              <textarea
                [(ngModel)]="tareaForm.instrucciones"
                rows="4"
                placeholder="Describí detalladamente qué debe hacer el alumno, cómo entregarlo y qué se evaluará..."
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-y"
              ></textarea>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">
                Criterios de entrega
                <span class="font-normal ml-1">(uno por línea)</span>
              </label>
              <textarea
                [(ngModel)]="tareaForm.criteriosRaw"
                rows="3"
                placeholder="Incluí el link de tu presentación de Canva&#10;El avatar debe tener al menos 5 características&#10;Describí un problema principal y una objeción"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-y"
              ></textarea>
            </div>
          </div>

          <!-- Alumno selector -->
          <div class="mt-4">
            <label class="block text-xs font-medium text-muted-foreground mb-2">Asignar a</label>
            <div class="flex flex-wrap gap-2">
              @for (a of academy.alumnos; track a.id) {
                <button
                  type="button"
                  (click)="toggleAlumno(a.id)"
                  [class.ring-2]="alumnosSelected().includes(a.id)"
                  [class.ring-primary]="alumnosSelected().includes(a.id)"
                  class="rounded-full px-3 py-1.5 text-sm border border-border hover:bg-secondary transition-colors flex items-center gap-2"
                >
                  <span class="h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" [style.background]="a.color">{{ a.avatar }}</span>
                  {{ a.nombre }}
                </button>
              }
            </div>
          </div>
          @if (errorTarea()) {
            <p class="text-xs text-destructive mt-2">{{ errorTarea() }}</p>
          }
          <div class="mt-4 flex justify-end">
            <button
              (click)="asignarTarea()"
              [disabled]="!tareaForm.titulo.trim() || alumnosSelected().length === 0"
              class="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Asignar tarea a {{ alumnosSelected().length || '' }} alumno{{ alumnosSelected().length !== 1 ? 's' : '' }}
            </button>
          </div>
        </div>

        <!-- Lista de tareas formales por alumno -->
        <div class="rounded-xl border border-border bg-card overflow-hidden">
          <div class="px-5 py-4 border-b border-border flex items-center justify-between">
            <p class="font-semibold">Tareas asignadas</p>
            <span class="text-xs text-muted-foreground">{{ totalTareas() }} total</span>
          </div>
          <div class="divide-y divide-border">
            @for (a of alumnosConTareas(); track a.id) {
              <div class="p-4">
                <div class="flex items-center gap-2 mb-3">
                  <span class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white" [style.background]="a.color">{{ a.avatar }}</span>
                  <span class="font-medium text-sm">{{ a.nombre }}</span>
                  <span class="text-xs text-muted-foreground">({{ a.tareas.length }})</span>
                  <a [routerLink]="['/estudiantes', a.id]" class="ml-auto text-xs text-primary hover:underline">Ver perfil →</a>
                </div>
                <div class="space-y-2">
                  @for (t of a.tareas; track t.id) {
                    <div class="flex items-center gap-3 rounded-lg border border-border px-4 py-3 hover:bg-secondary/20 transition-colors">
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium truncate">{{ t.titulo ?? 'Tarea sin título' }}</p>
                        <p class="text-xs text-muted-foreground">{{ t.modulo }} · {{ t.fecha }}</p>
                      </div>
                      <span [class]="estadoClass(t.estado)" class="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase shrink-0">
                        {{ estadoLabel(t.estado) }}
                      </span>
                      @if (t.link) {
                        <a [href]="t.link" target="_blank" class="text-primary hover:underline text-xs shrink-0">Ver entrega →</a>
                      }
                      <button
                        (click)="confirmarEliminar({ tipo: 'tarea', alumnoId: a.id, id: t.id, label: t.titulo ?? 'Tarea' })"
                        class="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                        title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  }
                </div>
              </div>
            }
            @if (alumnosConTareas().length === 0) {
              <div class="px-5 py-8 text-center text-sm text-muted-foreground">
                No hay tareas formales asignadas. Creá una arriba.
              </div>
            }
          </div>
        </div>
      }

    </div>

    <!-- Modal: confirmar eliminación -->
    @if (deleteTarget()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar?</h3>
          <p class="text-sm text-muted-foreground mb-4">
            Se eliminará <strong>"{{ deleteTarget()!.label }}"</strong>. Esta acción no se puede deshacer.
          </p>
          <div class="flex gap-2 justify-end">
            <button (click)="deleteTarget.set(null)" class="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary">
              Cancelar
            </button>
            <button (click)="ejecutarEliminar()"
              class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AsignarTareasComponent {
  tab = signal<Tab>('pasos');
  alumnosSelected = signal<number[]>([]);
  deleteTarget = signal<DeleteTarget | null>(null);

  errorPaso = signal('');
  errorTarea = signal('');

  pasoForm = { tarea: '', descripcion: '', modulo: '', link: '', urgencia: 'normal' as Urgencia };
  tareaForm = { titulo: '', instrucciones: '', criteriosRaw: '', modulo: '' };

  constructor(public academy: AcademyDataService) {}

  // ─── Alumno selector (shared) ────────────────────────────────────────────
  toggleAlumno(id: number): void {
    const cur = this.alumnosSelected();
    this.alumnosSelected.set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  resetSelected(): void { this.alumnosSelected.set([]); }

  // ─── Próximos Pasos ───────────────────────────────────────────────────────
  asignarPaso(): void {
    if (!this.pasoForm.tarea.trim()) { this.errorPaso.set('El nombre de la tarea es obligatorio.'); return; }
    if (!this.alumnosSelected().length) { this.errorPaso.set('Seleccioná al menos un alumno.'); return; }
    this.errorPaso.set('');
    for (const id of this.alumnosSelected()) {
      this.academy.addProximoPaso(id, {
        tarea: this.pasoForm.tarea.trim(),
        descripcion: this.pasoForm.descripcion.trim() || undefined,
        modulo: this.pasoForm.modulo.trim() || undefined,
        link: this.pasoForm.link.trim() || undefined,
        urgencia: this.pasoForm.urgencia,
      });
    }
    this.pasoForm = { tarea: '', descripcion: '', modulo: '', link: '', urgencia: 'normal' };
    this.resetSelected();
  }

  alumnosConPasos(): Alumno[] {
    return this.academy.alumnos.filter((a) => a.proximosPasos.length > 0);
  }

  totalPasos(): number {
    return this.academy.alumnos.reduce((s, a) => s + a.proximosPasos.length, 0);
  }

  urgenciaClass(u?: string): string {
    if (u === 'urgente') return 'bg-destructive/15 text-destructive';
    if (u === 'alta') return 'bg-warning/15 text-warning';
    return 'bg-muted text-muted-foreground';
  }

  // ─── Tareas Formales ──────────────────────────────────────────────────────
  asignarTarea(): void {
    if (!this.tareaForm.titulo.trim()) { this.errorTarea.set('El título es obligatorio.'); return; }
    if (!this.alumnosSelected().length) { this.errorTarea.set('Seleccioná al menos un alumno.'); return; }
    this.errorTarea.set('');
    const criterios = this.tareaForm.criteriosRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const id of this.alumnosSelected()) {
      this.academy.addTarea(id, {
        modulo: this.tareaForm.modulo.trim() || 'General',
        titulo: this.tareaForm.titulo.trim(),
        instrucciones: this.tareaForm.instrucciones.trim() || undefined,
        criterios: criterios.length ? criterios : undefined,
      });
    }
    this.tareaForm = { titulo: '', instrucciones: '', criteriosRaw: '', modulo: '' };
    this.resetSelected();
  }

  alumnosConTareas(): Alumno[] {
    return this.academy.alumnos.filter((a) => a.tareas.length > 0);
  }

  totalTareas(): number {
    return this.academy.alumnos.reduce((s, a) => s + a.tareas.length, 0);
  }

  estadoLabel(estado?: string): string {
    if (estado === 'aprobada') return 'Aprobada';
    if (estado === 'revisado') return 'Revisada';
    if (estado === 'pendiente') return 'Enviada';
    return 'Sin entrega';
  }

  estadoClass(estado?: string): string {
    if (estado === 'aprobada') return 'bg-success/15 text-success';
    if (estado === 'revisado') return 'bg-primary/15 text-primary';
    if (estado === 'pendiente') return 'bg-warning/15 text-warning';
    return 'bg-muted text-muted-foreground';
  }

  // ─── Delete modal ─────────────────────────────────────────────────────────
  confirmarEliminar(target: DeleteTarget): void {
    this.deleteTarget.set(target);
  }

  ejecutarEliminar(): void {
    const t = this.deleteTarget();
    if (!t) return;
    if (t.tipo === 'paso') {
      this.academy.removeProximoPaso(t.alumnoId, t.id);
    } else {
      this.academy.removeTarea(t.alumnoId, t.id);
    }
    this.deleteTarget.set(null);
  }
}

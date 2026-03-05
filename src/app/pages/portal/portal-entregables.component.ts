import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Tarea } from '../../core/models/academy.models';

@Component({
  selector: 'app-portal-entregables',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (portal.alumno(); as a) {
      <div class="space-y-6 w-full">
        <div>
          <h1 class="text-2xl font-bold">Repositorio de Entregables</h1>
          <p class="text-sm text-muted-foreground mt-1">Historial de tareas enviadas y feedback de los mentores</p>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Enviar nuevo entregable</h3>
          <div class="flex gap-2">
            <input type="text" [(ngModel)]="submitLink" placeholder="Pegá el link de tu Drive..." class="flex-1 rounded-lg border border-border px-4 py-2">
            <button (click)="submitEntregable()" class="rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:opacity-90">Enviar</button>
          </div>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Mis entregables</h3>
          @if (a.tareas.length === 0) {
            <p class="text-muted-foreground text-sm py-8 text-center">Aún no enviaste entregables. Subí tu primer trabajo cuando lo tengas listo.</p>
          } @else {
            <div class="space-y-4">
              @for (t of a.tareas; track t.id) {
                <div class="rounded-lg border border-border p-4 transition-all hover:border-primary/30" [ngClass]="{'border-l-4 border-l-primary': t.revisado}">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span class="font-medium text-sm">{{ t.modulo }}</span>
                    <span class="text-xs font-medium px-2 py-1 rounded-full" [ngClass]="estadoBadgeClass(t)">{{ estadoLabel(t) }}</span>
                  </div>
                  <p class="text-xs text-muted-foreground mb-2">{{ t.fecha }}</p>
                  <a [href]="t.link" target="_blank" class="text-primary text-sm hover:underline break-all">🔗 {{ t.link }}</a>
                  @if (t.feedback) {
                    <div class="mt-3 pt-3 border-t border-border">
                      <p class="text-xs font-semibold text-muted-foreground mb-1">Feedback del mentor</p>
                      <p class="text-sm">{{ t.feedback }}</p>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class PortalEntregablesComponent {
  submitLink = '';

  constructor(
    public portal: PortalAlumnoService,
    public academy: AcademyDataService
  ) {}

  submitEntregable(): void {
    const a = this.portal.alumno();
    if (!a || !this.submitLink.trim() || !this.submitLink.startsWith('http')) return;
    a.tareas.unshift({
      id: Date.now(),
      modulo: a.moduloActual,
      link: this.submitLink,
      revisado: false,
      fecha: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }),
    });
    this.submitLink = '';
    this.portal.setAlumno({ ...a });
  }

  estadoLabel(t: Tarea): string {
    if (t.estado === 'aprobada') return 'Aprobada';
    if (t.revisado || t.estado === 'revisado') return 'Revisado';
    return 'En revisión';
  }

  estadoBadgeClass(t: Tarea): string {
    if (t.estado === 'aprobada') return 'bg-success/20 text-success';
    if (t.revisado || t.estado === 'revisado') return 'bg-warning/20 text-warning';
    return 'bg-muted text-muted-foreground';
  }
}

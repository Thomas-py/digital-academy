import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { ContenidoService } from '../../core/services/contenido.service';
import type { Alumno } from '../../core/models/academy.models';

@Component({
  selector: 'app-portal-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (portal.alumno(); as a) {
      <div class="space-y-6 w-full">

        <!-- Bienvenida + progreso -->
        <div class="rounded-xl border border-border bg-card p-6 border-t-4 border-t-primary">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-xl font-bold">¡Hola, {{ firstName(a) }}! 👋</h2>
              <p class="text-sm text-muted-foreground mt-1">{{ a.programa }}</p>
            </div>
            <div class="h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0"
              [style.background]="a.color + '22'" [style.color]="a.color">
              {{ a.avatar }}
            </div>
          </div>
          <div class="mt-5">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="font-medium text-muted-foreground">Progreso del programa</span>
              <span class="font-bold text-primary">{{ lmsPct(a) }}%</span>
            </div>
            <div class="h-2.5 rounded-full bg-muted overflow-hidden">
              <div class="h-full rounded-full bg-primary transition-all duration-500" [style.width.%]="lmsPct(a)"></div>
            </div>
            <p class="text-xs text-muted-foreground mt-1.5">
              {{ lmsProgreso(a).completadas }} de {{ lmsProgreso(a).total }} lecciones completadas · Semana {{ a.semanaActual }}
            </p>
          </div>
        </div>

        <!-- Stats rápidas -->
        <div class="grid gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-border bg-card p-5">
            <p class="text-xs text-muted-foreground mb-1">Semana actual</p>
            <p class="text-2xl font-bold">{{ a.semanaActual }}<span class="text-sm font-normal text-muted-foreground">/{{ a.totalSemanas }}</span></p>
          </div>
          <div class="rounded-xl border border-border bg-card p-5">
            <p class="text-xs text-muted-foreground mb-1">Tareas pendientes</p>
            <p class="text-2xl font-bold">{{ countTareasSinEntregar(a) }}</p>
          </div>
          <div class="rounded-xl border border-border bg-card p-5">
            <p class="text-xs text-muted-foreground mb-1">Pagos</p>
            <p class="text-2xl font-bold" [style.color]="a.pagos.estado === 'Al día' ? 'var(--success)' : 'var(--destructive)'">
              {{ a.pagos.estado }}
            </p>
          </div>
        </div>

        <!-- Accesos rápidos -->
        <div>
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Acceso rápido</h3>
          <div class="grid gap-3 sm:grid-cols-3">
            <a routerLink="/portal/clases"
              class="rounded-xl border border-border bg-card p-5 flex items-center gap-4 hover:bg-secondary/30 hover:border-primary/40 transition-all group">
              <div class="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                🎬
              </div>
              <div>
                <p class="font-semibold text-sm">Mis Clases</p>
                <p class="text-xs text-muted-foreground">Continuar donde lo dejé</p>
              </div>
            </a>
            <a routerLink="/portal/tareas"
              class="rounded-xl border border-border bg-card p-5 flex items-center gap-4 hover:bg-secondary/30 hover:border-primary/40 transition-all group">
              <div class="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                ✅
              </div>
              <div>
                <p class="font-semibold text-sm">Mis Tareas</p>
                @if (countTareasSinEntregar(a) > 0) {
                  <p class="text-xs text-warning font-medium">{{ countTareasSinEntregar(a) }} pendiente{{ countTareasSinEntregar(a) !== 1 ? 's' : '' }}</p>
                } @else {
                  <p class="text-xs text-muted-foreground">Ver entregables</p>
                }
              </div>
            </a>
            <a routerLink="/portal/mensajes"
              class="rounded-xl border border-border bg-card p-5 flex items-center gap-4 hover:bg-secondary/30 hover:border-primary/40 transition-all group">
              <div class="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                💬
              </div>
              <div>
                <p class="font-semibold text-sm">Mensajes</p>
                <p class="text-xs text-muted-foreground">Contactar al mentor</p>
              </div>
            </a>
          </div>
        </div>

        <!-- Próximos pasos + documentos -->
        <div class="grid gap-4 lg:grid-cols-2">

          <!-- Próximos pasos -->
          <div class="rounded-xl border border-border bg-card overflow-hidden">
            <div class="px-5 py-4 border-b border-border flex items-center justify-between">
              <p class="font-semibold">Próximos pasos</p>
              <a routerLink="/portal/tareas" class="text-xs text-primary hover:underline">Ver todos →</a>
            </div>
            <div class="divide-y divide-border">
              @for (p of a.proximosPasos.slice(0, 4); track p.id) {
                <div class="flex items-center gap-3 px-5 py-3" [class.opacity-50]="p.completado">
                  <div class="h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-all"
                    [class]="p.completado ? 'border-success bg-success/10' : 'border-border'">
                    @if (p.completado) {
                      <svg class="h-3 w-3 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                      </svg>
                    }
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm truncate" [class.line-through]="p.completado">{{ p.tarea }}</p>
                    @if (p.urgencia && p.urgencia !== 'normal') {
                      <span class="text-[10px]" [class]="p.urgencia === 'urgente' ? 'text-destructive' : 'text-warning'">
                        {{ p.urgencia === 'urgente' ? '🔴 Urgente' : '🟡 Alta prioridad' }}
                      </span>
                    }
                  </div>
                  @if (p.link) {
                    <a [href]="p.link" target="_blank" class="text-xs text-primary hover:underline shrink-0">Doc →</a>
                  }
                </div>
              }
              @if (a.proximosPasos.length === 0) {
                <div class="px-5 py-6 text-sm text-muted-foreground text-center">Sin pasos asignados por ahora</div>
              }
            </div>
          </div>

          <!-- Documentos -->
          <div class="rounded-xl border border-border bg-card overflow-hidden">
            <div class="px-5 py-4 border-b border-border">
              <p class="font-semibold">Recursos del programa</p>
            </div>
            <div class="divide-y divide-border">
              @for (d of academy.documentos.slice(0, 5); track d.id) {
                <div class="flex items-center gap-3 px-5 py-3">
                  <div class="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center text-base shrink-0">
                    {{ tipoIcono(d.tipo) }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium truncate">{{ d.nombre }}</p>
                    <p class="text-xs text-muted-foreground truncate">{{ d.descripcion }}</p>
                  </div>
                  <a [href]="d.url" target="_blank"
                    class="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors shrink-0">
                    Abrir
                  </a>
                </div>
              }
              @if (academy.documentos.length === 0) {
                <div class="px-5 py-6 text-sm text-muted-foreground text-center">No hay documentos disponibles aún</div>
              }
            </div>
          </div>
        </div>

      </div>
    }
  `,
})
export class PortalInicioComponent {
  constructor(
    public portal: PortalAlumnoService,
    public academy: AcademyDataService,
    private contenido: ContenidoService,
  ) {}

  firstName(a: Alumno): string {
    return a.nombre.split(' ')[0];
  }

  lmsProgreso(a: Alumno): { completadas: number; total: number; pct: number } {
    return this.contenido.getProgresoAlumno(a.id);
  }

  lmsPct(a: Alumno): number {
    return this.lmsProgreso(a).pct;
  }

  countTareasSinEntregar(a: Alumno): number {
    return a.tareas.filter((t) => !t.link || !t.link.trim()).length;
  }

  tipoIcono(tipo: string): string {
    const map: Record<string, string> = { plantilla: '📄', contrato: '📝', ejercicio: '✏️', guia: '📚' };
    return map[tipo] ?? '📎';
  }
}

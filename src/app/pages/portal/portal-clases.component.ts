import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ContenidoService } from '../../core/services/contenido.service';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import type { Leccion, SemanaPrograma } from '../../core/models/academy.models';

interface SemanaVista {
  semana: SemanaPrograma;
  desbloqueada: boolean;
  lecciones: Leccion[];
  completadas: number;
}

@Component({
  selector: 'app-portal-clases',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="space-y-6 w-full">
      <div>
        <h1 class="text-2xl font-bold">Mis Clases</h1>
        <p class="text-sm text-muted-foreground mt-1">
          Completá cada clase para desbloquear la siguiente semana.
        </p>
      </div>

      <!-- Barra de progreso general -->
      @if (progreso().total > 0) {
        <div class="rounded-xl border border-border bg-card p-4">
          <div class="flex justify-between items-center mb-2">
            <span class="text-sm font-medium">Progreso general</span>
            <span class="text-sm font-bold text-primary">{{ progreso().pct }}%</span>
          </div>
          <div class="h-2 rounded-full bg-secondary overflow-hidden">
            <div class="h-full rounded-full bg-primary transition-all duration-500"
              [style.width.%]="progreso().pct"></div>
          </div>
          <p class="text-xs text-muted-foreground mt-1.5">
            {{ progreso().completadas }} de {{ progreso().total }} clases completadas
          </p>
        </div>
      }

      <!-- Semanas -->
      @for (vista of semanasVista(); track vista.semana.id) {
        <div class="rounded-xl border overflow-hidden"
          [class]="vista.desbloqueada ? 'border-border bg-card' : 'border-border/50 bg-card/50'">

          <!-- Header semana -->
          <div class="flex items-center gap-3 p-4 border-b"
            [class]="vista.desbloqueada ? 'border-border' : 'border-border/50'">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg shrink-0 text-sm font-bold"
              [class]="vista.desbloqueada ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'">
              @if (vista.desbloqueada) { {{ vista.semana.numero }} } @else { 🔒 }
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold" [class]="!vista.desbloqueada ? 'text-muted-foreground' : ''">
                {{ vista.semana.titulo }}
              </p>
              @if (vista.semana.descripcion) {
                <p class="text-xs text-muted-foreground">{{ vista.semana.descripcion }}</p>
              }
            </div>
            @if (vista.desbloqueada && vista.lecciones.length > 0) {
              <span class="shrink-0 text-xs text-muted-foreground">
                {{ vista.completadas }}/{{ vista.lecciones.length }}
              </span>
            }
            @if (vista.completadas > 0 && vista.completadas === vista.lecciones.length && vista.desbloqueada) {
              <span class="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium bg-success/10 text-success">✓ Completada</span>
            }
          </div>

          <!-- Lecciones si desbloqueada -->
          @if (vista.desbloqueada) {
            @for (leccion of vista.lecciones; track leccion.id) {
              <div class="flex items-center gap-4 px-4 py-3 border-b border-border/50 last:border-0"
                [class]="isCompleta(leccion.id) ? 'bg-success/5' : 'hover:bg-secondary/30'">
                <span class="text-xl shrink-0">{{ tipoIcono(leccion.tipo) }}</span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium" [class]="isCompleta(leccion.id) ? 'line-through text-muted-foreground' : ''">
                    {{ leccion.titulo }}
                  </p>
                  @if (leccion.duracion) {
                    <p class="text-xs text-muted-foreground">{{ leccion.duracion }}</p>
                  }
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  @if (isCompleta(leccion.id)) {
                    <span class="text-success text-sm">✓ Vista</span>
                  }
                  @if (leccion.tipo === 'video') {
                    <a [routerLink]="['/portal/clase', leccion.id]"
                      class="inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
                      [class]="isCompleta(leccion.id)
                        ? 'border border-border text-muted-foreground hover:bg-secondary'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'">
                      {{ isCompleta(leccion.id) ? 'Ver de nuevo' : 'Ver clase →' }}
                    </a>
                  } @else {
                    <a [href]="leccion.url" target="_blank" (click)="verClase(leccion.id)"
                      class="inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
                      [class]="isCompleta(leccion.id)
                        ? 'border border-border text-muted-foreground hover:bg-secondary'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'">
                      {{ isCompleta(leccion.id) ? 'Abrir de nuevo ↗' : 'Abrir recurso ↗' }}
                    </a>
                  }
                </div>
              </div>
            }
            @if (vista.lecciones.length === 0) {
              <div class="px-4 py-6 text-center text-sm text-muted-foreground">
                El mentor aún no cargó clases para esta semana.
              </div>
            }
          } @else {
            <div class="px-4 py-6 text-center text-muted-foreground">
              <p class="text-sm">🔒 Completá todas las clases de la semana anterior para desbloquear esta.</p>
              @if (vista.semana.numero > 1) {
                <p class="text-xs mt-1">Necesitás completar <strong>Semana {{ vista.semana.numero - 1 }}</strong></p>
              }
            </div>
          }
        </div>
      }

      @if (semanasVista().length === 0) {
        <div class="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
          <p class="text-4xl mb-3">📚</p>
          <p class="font-medium">El contenido estará disponible próximamente</p>
        </div>
      }

      <div class="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p class="text-sm text-muted-foreground">¿Tenés alguna duda sobre el contenido?</p>
        <div class="flex gap-2">
          <a routerLink="/portal/mensajes" class="rounded-lg border px-3 py-1.5 text-sm hover:bg-secondary">Escribir al mentor</a>
          <a routerLink="/portal/agendar" class="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90">Agendar llamada</a>
        </div>
      </div>
    </div>
  `,
})
export class PortalClasesComponent {
  constructor(private contenido: ContenidoService, private portalAlumno: PortalAlumnoService) {}

  private alumnoId = computed(() => this.portalAlumno.alumno()?.id ?? 0);

  progreso = computed(() => this.contenido.getProgresoAlumno(this.alumnoId()));

  semanasVista = computed((): SemanaVista[] => {
    const alumnoId = this.alumnoId();
    return this.contenido.semanasPublicadas().map((semana) => {
      const lecciones = [...this.contenido.lecciones()]
        .filter((l) => l.semanaNumero === semana.numero && l.publicado)
        .sort((a, b) => a.orden - b.orden);
      return {
        semana,
        desbloqueada: this.contenido.isSemanaDesbloqueada(alumnoId, semana.numero),
        lecciones,
        completadas: lecciones.filter((l) => this.contenido.isCompleta(alumnoId, l.id)).length,
      };
    });
  });

  isCompleta(leccionId: number): boolean {
    return this.contenido.isCompleta(this.alumnoId(), leccionId);
  }

  verClase(leccionId: number): void {
    this.contenido.marcarCompleta(this.alumnoId(), leccionId);
  }

  tipoIcono(tipo: Leccion['tipo']): string {
    return { video: '📹', ejercicio: '📝', documento: '📄' }[tipo] ?? '📌';
  }
}

import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { ContenidoService } from '../../core/services/contenido.service';

@Component({
  selector: 'app-portal-progreso',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6 w-full">
      <div>
        <h1 class="text-2xl font-bold">Ruta de Aprendizaje</h1>
        <p class="text-sm text-muted-foreground mt-1">Completá clases para desbloquear logros y avanzar en el programa.</p>
      </div>

      <!-- Progreso general dinámico -->
      <div class="rounded-xl border border-border bg-card p-6">
        <h3 class="font-semibold mb-4">Progreso general</h3>
        <div class="flex items-center gap-4">
          <div class="flex-1">
            <div class="h-4 rounded-full bg-muted overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
                [style.width.%]="progreso().pct"></div>
            </div>
            <p class="text-sm text-muted-foreground mt-2">
              {{ progreso().pct }}% completado · {{ progreso().completadas }} de {{ progreso().total }} clases
            </p>
          </div>
          <div class="text-3xl font-bold text-primary">{{ progreso().pct }}%</div>
        </div>
      </div>

      <!-- Logros dinámicos -->
      <div class="rounded-xl border border-border bg-card p-6">
        <h3 class="font-semibold mb-4">Logros desbloqueados</h3>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (logro of logros(); track logro.id) {
            <div class="rounded-lg border p-4 text-center transition-all"
              [class]="logro.desbloqueado ? 'border-primary/50 bg-primary/5' : 'border-border opacity-50'">
              <span class="text-3xl block mb-2">{{ logro.icono }}</span>
              <p class="font-medium text-sm">{{ logro.nombre }}</p>
              <p class="text-xs text-muted-foreground mt-0.5">{{ logro.descripcion }}</p>
              @if (logro.desbloqueado) {
                <span class="inline-block mt-2 text-xs text-success font-medium">✓ Desbloqueado</span>
              } @else {
                <span class="inline-block mt-2 text-xs text-muted-foreground">Bloqueado</span>
              }
            </div>
          }
        </div>
      </div>

      <!-- Módulos del programa (dinámico desde ContenidoService) -->
      <div class="rounded-xl border border-border bg-card p-6">
        <h3 class="font-semibold mb-4">Módulos del programa</h3>
        <div class="space-y-2">
          @for (item of modulosVista(); track item.semana.id) {
            <div class="flex items-center gap-3 py-3 border-b last:border-0 rounded-lg px-3"
              [class]="item.esActual ? 'bg-primary/5 border-l-2 border-l-primary' : ''">
              <span class="text-xl shrink-0">
                @if (item.completada) { ✅ }
                @else if (item.desbloqueada) { 📖 }
                @else { 🔒 }
              </span>
              <span class="flex-1 text-sm font-medium">{{ item.semana.titulo }}</span>
              <div class="flex items-center gap-2 shrink-0">
                @if (item.total > 0) {
                  <span class="text-xs text-muted-foreground">{{ item.completadas }}/{{ item.total }}</span>
                }
                <span class="text-xs font-medium"
                  [class]="item.completada ? 'text-success' : item.esActual ? 'text-primary' : item.desbloqueada ? 'text-foreground' : 'text-muted-foreground'">
                  @if (item.completada) { ✓ Completada }
                  @else if (item.esActual) { En progreso }
                  @else if (item.desbloqueada) { Disponible }
                  @else { 🔒 Bloqueada }
                </span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class PortalProgresoComponent {
  constructor(private portal: PortalAlumnoService, private contenido: ContenidoService) {}

  private alumnoId = computed(() => this.portal.alumno()?.id ?? 0);

  progreso = computed(() => this.contenido.getProgresoAlumno(this.alumnoId()));

  semanaActual = computed(() => this.contenido.getSemanaActual(this.alumnoId()));

  logros = computed(() =>
    this.portal.logros().map((l) => ({
      ...l,
      desbloqueado: l.modulo <= this.semanaActual(),
    }))
  );

  modulosVista = computed(() => {
    const alumnoId = this.alumnoId();
    return this.contenido.semanasPublicadas().map((semana) => {
      const lecciones = this.contenido.lecciones().filter((l) => l.semanaNumero === semana.numero && l.publicado);
      const completadas = lecciones.filter((l) => this.contenido.isCompleta(alumnoId, l.id)).length;
      const desbloqueada = this.contenido.isSemanaDesbloqueada(alumnoId, semana.numero);
      const completada = lecciones.length > 0 && completadas === lecciones.length;
      const esActual = desbloqueada && !completada;
      return { semana, desbloqueada, completada, esActual, completadas, total: lecciones.length };
    });
  });
}

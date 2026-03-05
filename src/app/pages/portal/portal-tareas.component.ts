import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Tarea, ProximoPaso } from '../../core/models/academy.models';

type FiltroTareas = 'todas' | 'pendientes' | 'entregadas' | 'aprobadas';

@Component({
  selector: 'app-portal-tareas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (portal.alumno(); as a) {
      <div class="space-y-8 w-full">

        <!-- ── HEADER ── -->
        <div>
          <h1 class="text-2xl font-bold">Mis Tareas</h1>
          <p class="text-sm text-muted-foreground mt-1">
            Revisá las consignas, completá las actividades y enviá tus entregas.
          </p>
        </div>

        <!-- ── PRÓXIMOS PASOS ── -->
        @if (proximosPasos().length > 0) {
          <section>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-semibold">Próximos pasos</h2>
              <span class="text-xs text-muted-foreground">
                {{ pasosCompletados() }}/{{ proximosPasos().length }} completados
              </span>
            </div>

            <!-- Barra de progreso próximos pasos -->
            @if (proximosPasos().length > 0) {
              <div class="h-1.5 rounded-full bg-secondary mb-4 overflow-hidden">
                <div class="h-full rounded-full bg-primary transition-all duration-500"
                  [style.width.%]="pasosProgresoPct()">
                </div>
              </div>
            }

            <div class="space-y-2">
              @for (paso of proximosPasos(); track paso.id) {
                <div class="flex items-start gap-3 rounded-xl border p-4 transition-all duration-200"
                  [class]="paso.completado
                    ? 'border-border/50 bg-muted/30'
                    : urgenciaClass(paso)">

                  <!-- Checkbox -->
                  <button (click)="togglePaso(a.id, paso.id)"
                    class="mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-all duration-200"
                    [class]="paso.completado
                      ? 'bg-success border-success text-white'
                      : 'border-current hover:border-primary'">
                    @if (paso.completado) {
                      <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                      </svg>
                    }
                  </button>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <p class="text-sm font-medium leading-snug"
                        [class.line-through]="paso.completado"
                        [class.text-muted-foreground]="paso.completado">
                        {{ paso.tarea }}
                      </p>
                      @if (!paso.completado) {
                        @if (paso.urgencia === 'urgente') {
                          <span class="text-[10px] font-bold rounded-full px-2 py-0.5 bg-destructive/10 text-destructive shrink-0">
                            Urgente
                          </span>
                        } @else if (paso.urgencia === 'alta') {
                          <span class="text-[10px] font-bold rounded-full px-2 py-0.5 bg-warning/10 text-warning shrink-0">
                            Prioritario
                          </span>
                        }
                      }
                    </div>
                    @if (paso.descripcion) {
                      <p class="text-xs text-muted-foreground mt-0.5 leading-snug">{{ paso.descripcion }}</p>
                    }
                    @if (paso.modulo) {
                      <p class="text-[11px] text-muted-foreground mt-1">📚 {{ paso.modulo }}</p>
                    }
                  </div>

                  @if (paso.link && !paso.completado) {
                    <a [href]="paso.link" target="_blank"
                      class="shrink-0 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-secondary transition-colors">
                      Abrir ↗
                    </a>
                  }
                </div>
              }
            </div>
          </section>
        }

        <!-- ── TAREAS ── -->
        <section>
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 class="text-base font-semibold">Tareas asignadas</h2>

            <!-- Filtros -->
            <div class="flex gap-1 p-1 rounded-lg bg-muted self-start sm:self-auto">
              @for (f of filtros; track f.key) {
                <button (click)="filtro.set(f.key)"
                  class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                  [class]="filtro() === f.key
                    ? 'bg-card shadow text-foreground'
                    : 'text-muted-foreground hover:text-foreground'">
                  {{ f.label }}
                  @if (conteo(f.key) > 0) {
                    <span class="ml-1 rounded-full bg-primary/20 text-primary px-1.5 text-[10px]">
                      {{ conteo(f.key) }}
                    </span>
                  }
                </button>
              }
            </div>
          </div>

          @if (tareasFiltradas().length === 0) {
            <div class="rounded-xl border border-dashed border-border p-10 text-center">
              <p class="text-3xl mb-2">📋</p>
              <p class="text-sm text-muted-foreground">No hay tareas en esta categoría.</p>
            </div>
          }

          <!-- Layout dos paneles en desktop, lista en mobile -->
          <div class="flex gap-5 items-start">

            <!-- Lista de tareas -->
            <div class="flex-1 space-y-3 min-w-0"
              [class]="tareaSeleccionada() ? 'hidden lg:block lg:w-72 lg:flex-none' : 'w-full'">
              @for (t of tareasFiltradas(); track t.id) {
                <button (click)="seleccionar(t)"
                  class="w-full text-left rounded-xl border p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
                  [class]="tareaSeleccionada()?.id === t.id
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border bg-card'">
                  <div class="flex items-start justify-between gap-2 mb-2">
                    <span class="text-xs font-medium text-muted-foreground truncate">{{ t.modulo }}</span>
                    <span class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      [class]="estadoBadgeClass(t)">
                      {{ estadoLabel(t) }}
                    </span>
                  </div>
                  <p class="text-sm font-semibold leading-snug mb-1">
                    {{ t.titulo ?? t.modulo }}
                  </p>
                  @if (t.fecha) {
                    <p class="text-[11px] text-muted-foreground">📅 Asignada: {{ t.fecha }}</p>
                  }
                  @if (t.feedback) {
                    <p class="text-[11px] text-primary mt-1.5 flex items-center gap-1">
                      <span>💬</span> Tiene feedback del mentor
                    </p>
                  }
                </button>
              }
            </div>

            <!-- Panel de detalle -->
            @if (tareaSeleccionada(); as t) {
              <div class="flex-1 min-w-0 rounded-xl border border-border bg-card overflow-hidden">

                <!-- Header del panel -->
                <div class="flex items-start justify-between gap-3 px-6 py-4 border-b border-border bg-muted/30">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap mb-1">
                      <span class="text-xs font-medium text-muted-foreground">{{ t.modulo }}</span>
                      <span class="text-xs text-muted-foreground">·</span>
                      @if (t.fecha) { <span class="text-xs text-muted-foreground">{{ t.fecha }}</span> }
                    </div>
                    <h3 class="font-bold text-lg leading-snug">{{ t.titulo ?? t.modulo }}</h3>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="rounded-full px-3 py-1 text-xs font-semibold" [class]="estadoBadgeClass(t)">
                      {{ estadoLabel(t) }}
                    </span>
                    <button (click)="tareaSeleccionada.set(null)"
                      class="lg:hidden rounded-lg border border-border p-1.5 hover:bg-secondary text-muted-foreground">
                      ✕
                    </button>
                  </div>
                </div>

                <div class="p-6 space-y-6">

                  <!-- Instrucciones -->
                  @if (t.instrucciones) {
                    <div>
                      <h4 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        📋 Consigna
                      </h4>
                      <p class="text-sm leading-relaxed text-foreground">{{ t.instrucciones }}</p>
                    </div>
                  }

                  <!-- Criterios de entrega -->
                  @if (t.criterios && t.criterios.length > 0) {
                    <div>
                      <h4 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        ✅ Criterios de entrega
                      </h4>
                      <ul class="space-y-1.5">
                        @for (c of t.criterios; track c) {
                          <li class="flex items-start gap-2 text-sm">
                            <span class="mt-0.5 h-4 w-4 rounded-full border-2 border-border flex items-center justify-center shrink-0">
                              <span class="h-1.5 w-1.5 rounded-full bg-muted-foreground"></span>
                            </span>
                            {{ c }}
                          </li>
                        }
                      </ul>
                    </div>
                  }

                  <!-- Documento adjunto -->
                  @if (documentoDeTarea(t); as doc) {
                    <div>
                      <h4 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        📎 Recursos
                      </h4>
                      <a [href]="doc.url" target="_blank"
                        class="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary/50 hover:border-primary/30 transition-colors group">
                        <span class="text-xl">{{ docIcono(doc.tipo) }}</span>
                        <div class="flex-1 min-w-0">
                          <p class="font-medium group-hover:text-primary transition-colors">{{ doc.nombre }}</p>
                          <p class="text-xs text-muted-foreground">{{ doc.descripcion }}</p>
                        </div>
                        <span class="text-muted-foreground text-xs shrink-0">Abrir ↗</span>
                      </a>
                    </div>
                  }

                  <!-- Feedback del mentor -->
                  @if (t.feedback) {
                    <div class="rounded-xl border border-primary/20 bg-primary/5 p-4">
                      <p class="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5">
                        <span>💬</span> Feedback del mentor
                      </p>
                      <p class="text-sm leading-relaxed">{{ t.feedback }}</p>
                    </div>
                  }

                  <!-- Entrega existente -->
                  @if (t.link && t.link !== '#') {
                    <div class="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                      <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        📤 Tu entrega
                      </p>
                      <a [href]="t.link" target="_blank"
                        class="flex items-center gap-2 text-sm text-primary hover:underline break-all">
                        <span class="shrink-0">🔗</span>
                        {{ t.link }}
                        <span class="shrink-0 text-xs">↗</span>
                      </a>
                      @if (t.notaEntrega) {
                        <p class="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
                          <span class="font-medium">Nota:</span> {{ t.notaEntrega }}
                        </p>
                      }
                    </div>
                  }

                  <!-- Separador estado -->
                  <div class="border-t border-border"></div>

                  <!-- Sección de entrega -->
                  @if (t.estado !== 'aprobada') {
                    @if (!entregando()) {
                      <div class="flex items-center gap-3">
                        <button (click)="entregando.set(true)"
                          class="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                          {{ (t.link && t.link !== '#') ? '✏️ Actualizar entrega' : '📤 Enviar entrega' }}
                        </button>
                        @if (t.link && t.link !== '#' && !t.feedback) {
                          <p class="text-xs text-muted-foreground">Tu entrega está en revisión</p>
                        }
                      </div>
                    } @else {
                      <div class="rounded-xl border border-primary/30 bg-primary/5 p-5 space-y-4">
                        <p class="font-semibold text-sm">
                          {{ (t.link && t.link !== '#') ? 'Actualizar entrega' : 'Enviar tu entrega' }}
                        </p>

                        <div class="space-y-1">
                          <label class="text-xs font-medium text-muted-foreground">
                            Link de tu trabajo <span class="text-destructive">*</span>
                          </label>
                          <input
                            [(ngModel)]="linkEntrega"
                            type="url"
                            placeholder="https://docs.google.com/... o Notion, Drive..."
                            class="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                          <p class="text-[11px] text-muted-foreground">
                            Asegurate de que el link tenga permisos de lectura activados
                          </p>
                        </div>

                        <div class="space-y-1">
                          <label class="text-xs font-medium text-muted-foreground">
                            Nota para el mentor (opcional)
                          </label>
                          <textarea
                            [(ngModel)]="notaEntrega"
                            rows="3"
                            placeholder="Contale al mentor qué hiciste, qué dudas tenés o qué te costó más..."
                            class="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                          ></textarea>
                        </div>

                        @if (errorEntrega()) {
                          <p class="text-xs text-destructive">{{ errorEntrega() }}</p>
                        }

                        <div class="flex gap-3">
                          <button (click)="enviarEntrega(a.id, t)"
                            [disabled]="!linkEntrega.trim()"
                            class="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
                            Enviar entrega →
                          </button>
                          <button (click)="cancelarEntrega()"
                            class="rounded-xl border border-border px-5 py-2.5 text-sm hover:bg-secondary transition-colors">
                            Cancelar
                          </button>
                        </div>
                      </div>
                    }
                  } @else {
                    <div class="flex items-center gap-3 rounded-xl bg-success/10 border border-success/20 px-4 py-3">
                      <span class="text-xl">🎉</span>
                      <div>
                        <p class="text-sm font-semibold text-success">Tarea aprobada</p>
                        <p class="text-xs text-muted-foreground">El mentor revisó y aprobó tu entrega.</p>
                      </div>
                    </div>
                  }

                </div>
              </div>
            }

          </div>
        </section>

      </div>
    }
  `,
})
export class PortalTareasComponent {
  proximosPasos = computed(() => this.portal.alumno()?.proximosPasos ?? []);
  tareas = computed(() => this.portal.alumno()?.tareas ?? []);
  pasosCompletados = computed(() => this.proximosPasos().filter((p) => p.completado).length);
  pasosProgresoPct = computed(() => this.proximosPasos().length > 0 ? Math.round((this.pasosCompletados() / this.proximosPasos().length) * 100) : 0);

  filtro = signal<FiltroTareas>('todas');
  tareaSeleccionada = signal<Tarea | null>(null);
  entregando = signal(false);
  linkEntrega = '';
  notaEntrega = '';
  errorEntrega = signal('');

  readonly filtros: { key: FiltroTareas; label: string }[] = [
    { key: 'todas',      label: 'Todas' },
    { key: 'pendientes', label: 'Pendientes' },
    { key: 'entregadas', label: 'Enviadas' },
    { key: 'aprobadas',  label: 'Aprobadas' },
  ];

  tareasFiltradas = computed(() => {
    const lista = this.tareas();
    switch (this.filtro()) {
      case 'pendientes': return lista.filter(t => !t.link || t.link === '#');
      case 'entregadas': return lista.filter(t => (t.link && t.link !== '#') && t.estado !== 'aprobada');
      case 'aprobadas':  return lista.filter(t => t.estado === 'aprobada');
      default: return lista;
    }
  });

  conteo(key: FiltroTareas): number {
    const lista = this.tareas();
    switch (key) {
      case 'pendientes': return lista.filter(t => !t.link || t.link === '#').length;
      case 'entregadas': return lista.filter(t => (t.link && t.link !== '#') && t.estado !== 'aprobada').length;
      case 'aprobadas':  return lista.filter(t => t.estado === 'aprobada').length;
      default: return lista.length;
    }
  }

  constructor(
    public portal: PortalAlumnoService,
    private academy: AcademyDataService,
  ) {}

  seleccionar(t: Tarea): void {
    this.tareaSeleccionada.set(t);
    this.entregando.set(false);
    this.linkEntrega = t.link && t.link !== '#' ? t.link : '';
    this.notaEntrega = t.notaEntrega ?? '';
    this.errorEntrega.set('');
  }

  togglePaso(alumnoId: number, pasoId: number): void {
    this.academy.toggleProximoPaso(alumnoId, pasoId);
  }

  cancelarEntrega(): void {
    this.entregando.set(false);
    this.errorEntrega.set('');
  }

  enviarEntrega(alumnoId: number, t: Tarea): void {
    const link = this.linkEntrega.trim();
    if (!link) { this.errorEntrega.set('El link es obligatorio.'); return; }
    try { new URL(link); } catch { this.errorEntrega.set('Ingresá una URL válida (ej: https://docs.google.com/...).'); return; }
    this.academy.addTareaEntrega(alumnoId, t.id, link, this.notaEntrega);
    this.entregando.set(false);
    this.errorEntrega.set('');
    // Refrescar referencia local
    const actualizado = this.portal.alumno()?.tareas.find(x => x.id === t.id);
    if (actualizado) this.tareaSeleccionada.set({ ...actualizado });
  }

  documentoDeTarea(t: Tarea) {
    if (!t.documentoId) return null;
    return this.academy.documentos.find(d => d.id === t.documentoId) ?? null;
  }

  urgenciaClass(paso: ProximoPaso): string {
    if (paso.urgencia === 'urgente') return 'border-destructive/30 bg-destructive/5';
    if (paso.urgencia === 'alta')    return 'border-warning/30 bg-warning/5';
    return 'border-border bg-card';
  }

  estadoLabel(t: Tarea): string {
    if (t.estado === 'aprobada')                       return '✓ Aprobada';
    if (t.estado === 'revisado' || t.revisado)         return '💬 Con feedback';
    if (t.link && t.link !== '#')                      return '📤 Enviada';
    return '⏳ Pendiente';
  }

  estadoBadgeClass(t: Tarea): string {
    if (t.estado === 'aprobada')               return 'bg-success/10 text-success';
    if (t.estado === 'revisado' || t.revisado) return 'bg-primary/10 text-primary';
    if (t.link && t.link !== '#')              return 'bg-warning/10 text-warning';
    return 'bg-muted text-muted-foreground';
  }

  docIcono(tipo: string): string {
    return ({ plantilla: '📋', contrato: '📝', guia: '📖', ejercicio: '✏️' } as Record<string, string>)[tipo] ?? '📎';
  }
}

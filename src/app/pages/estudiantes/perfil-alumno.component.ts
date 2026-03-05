import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { ContenidoService } from '../../core/services/contenido.service';
import type { Alumno, Tarea } from '../../core/models/academy.models';

@Component({
  selector: 'app-perfil-alumno',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (alumno(); as a) {
      <div class="space-y-6">
        <div class="flex items-center gap-3">
          <a routerLink="/estudiantes" class="text-sm text-muted-foreground hover:text-foreground">← Volver</a>
          <span class="text-muted-foreground">/</span>
          <span class="font-semibold">{{ a.nombre }}</span>
        </div>

        <div class="rounded-xl border border-border bg-card p-6 border-t-4 border-t-primary">
          <div class="flex flex-col lg:flex-row gap-6">
            <div class="h-18 w-18 rounded-full flex items-center justify-center text-2xl font-bold" [style.background]="'linear-gradient(135deg,'+a.color+'cc,'+a.color+'55)'">{{ a.avatar }}</div>
            <div class="flex-1">
              <h1 class="text-2xl font-bold">{{ a.nombre }}</h1>
              <p class="text-sm text-muted-foreground mt-2">{{ a.email }} · {{ a.telefono }}</p>
              <p class="text-sm text-muted-foreground">Ingresó {{ a.ingreso }} · {{ a.programa }}</p>
              <div class="flex gap-2 mt-4">
                <span class="rounded-full px-3 py-0.5 text-xs bg-secondary">{{ a.moduloActual }}</span>
                <span class="rounded-full px-3 py-0.5 text-xs" [ngClass]="a.pagos.estado==='Al día'?'bg-success/10 text-success':'bg-destructive/10 text-destructive'">{{ a.pagos.estado }}</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <a [href]="whatsappUrl(a)" target="_blank" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground text-center">WhatsApp</a>
              <a routerLink="/tareas" class="rounded-lg border px-4 py-2 text-sm text-center hover:bg-secondary">Asignar tareas</a>
              <div class="mt-2 pt-2 border-t border-border">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" [checked]="portal.calendlyActivado()" (change)="toggleCalendly()" class="rounded border-border">
                  <span class="text-xs">Permitir agendar llamada</span>
                </label>
                <input [(ngModel)]="calendlyUrl" type="url" placeholder="URL Calendly" class="mt-1 w-full rounded border border-border px-2 py-1 text-xs" (blur)="guardarCalendlyUrl()">
              </div>
            </div>
          </div>
          <div class="mt-6">
            <p class="text-xs text-muted-foreground mb-1">Progreso — Semana {{ a.semanaActual }} de {{ a.totalSemanas }}</p>
            <div class="h-2 rounded-full bg-muted overflow-hidden"><div class="h-full rounded-full bg-primary" [style.width.%]="pct(a)"></div></div>
          </div>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Estado de pagos</h3>
            <p class="text-2xl font-bold" [style.color]="a.pagos.estado==='Al día'?'var(--success)':'var(--destructive)'">\${{ a.pagos.totalPagado | number }}</p>
            <p class="text-sm text-muted-foreground">de \${{ a.pagos.totalPrograma | number }} abonado</p>
            <p class="text-sm mt-2">{{ a.pagos.tipo }} · Cuota {{ a.pagos.cuotaActual }}/{{ a.pagos.totalCuotas }}</p>
          </div>
          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Onboarding {{ academy.getOnboardingPct(a) }}%</h3>
            <div class="space-y-2 text-sm">
              <p>✓ Usuario creado</p>
              <p [class.text-muted-foreground]="!a.onboarding.contratoFirmado">{{ a.onboarding.contratoFirmado ? '✓' : '○' }} Contrato firmado</p>
              <p [class.text-muted-foreground]="!a.onboarding.llamadaAgendada">{{ a.onboarding.llamadaAgendada ? '✓' : '○' }} Llamada agendada</p>
              <p [class.text-muted-foreground]="!a.onboarding.materialInicial">{{ a.onboarding.materialInicial ? '✓' : '○' }} Material inicial</p>
            </div>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 lg:col-span-2">
            <h3 class="font-semibold mb-4">Tareas asignadas</h3>
            <div class="mb-4 p-3 rounded-lg bg-muted/50 space-y-2">
              <input [(ngModel)]="nuevaTarea.tarea" type="text" placeholder="Nueva tarea (ej: Completar ejercicio de nicho)" class="w-full rounded border border-border px-3 py-2 text-sm" />
              <input [(ngModel)]="nuevaTarea.link" type="url" placeholder="Link del documento (opcional)" class="w-full rounded border border-border px-3 py-2 text-sm" />
              <div class="flex gap-2 flex-wrap">
                <input [(ngModel)]="nuevaTarea.modulo" type="text" placeholder="Módulo" class="rounded border border-border px-3 py-2 text-sm w-32" />
                <select [(ngModel)]="nuevaTarea.urgencia" class="rounded border border-border px-3 py-2 text-sm">
                  <option value="normal">Normal</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
                <button (click)="agregarTarea()" [disabled]="!nuevaTarea.tarea.trim()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Agregar</button>
              </div>
            </div>
            <div class="space-y-2">
              @for (p of a.proximosPasos; track p.id) {
                <div class="flex items-center gap-2 text-sm" [class.line-through]="p.completado" [class.text-muted-foreground]="p.completado">
                  <span (click)="toggleStep(p)" class="cursor-pointer shrink-0">{{ p.completado ? '✓' : '○' }}</span>
                  @if (p.urgencia === 'urgente') { <span class="rounded px-1.5 py-0.5 text-[10px] bg-destructive/15 text-destructive">URG</span> }
                  @if (p.urgencia === 'alta') { <span class="rounded px-1.5 py-0.5 text-[10px] bg-warning/15 text-warning">ALTA</span> }
                  <span class="flex-1">{{ p.tarea }}</span>
                  @if (p.link) { <a [href]="p.link" target="_blank" class="text-primary hover:underline text-xs">Ver doc</a> }
                  <button (click)="eliminarTarea(p.id)" class="text-muted-foreground hover:text-destructive shrink-0" title="Eliminar">×</button>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Entregables y revisiones</h3>
          @if (a.tareas.length === 0) {
            <p class="text-muted-foreground text-sm">Sin entregables</p>
          } @else {
            @for (t of a.tareas; track t.id) {
              <div class="flex items-center gap-4 py-3 border-b border-border last:border-0">
                <span class="font-medium text-sm">{{ t.modulo }}</span>
                <span class="text-xs text-muted-foreground">{{ t.fecha }}</span>
                @if (t.link) { <a [href]="t.link" target="_blank" class="text-xs text-primary">Ver entrega</a> }
                <button (click)="openRevisar(t)" class="ml-auto rounded-lg px-3 py-1 text-xs" [ngClass]="estadoTareaClass(t)">{{ estadoTareaLabel(t) }}</button>
              </div>
            }
          }
        </div>

        @if (revisando(); as t) {
          <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div class="rounded-xl border border-border bg-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <h3 class="text-lg font-bold mb-4">Revisar entrega — {{ t.modulo }}</h3>
              <div class="space-y-4">
                <div><label class="block text-sm font-medium mb-2">Resumen con IA</label><div class="flex gap-2"><textarea [(ngModel)]="revisarForm.aiResumen" rows="2" class="w-full rounded-lg border px-3 py-2" placeholder="Generar resumen..."></textarea><button (click)="generarResumen()" class="rounded-lg border px-4 py-2 text-sm whitespace-nowrap">Generar</button></div></div>
                <div><label class="block text-sm font-medium mb-2">Corrección y devolución</label><textarea [(ngModel)]="revisarForm.feedback" rows="4" class="w-full rounded-lg border px-3 py-2" placeholder="Feedback para el alumno..."></textarea></div>
                <div class="flex gap-3">
                  <button (click)="cancelRevisar()" class="rounded-lg border py-2 px-4">Cancelar</button>
                  <button (click)="guardarRevision('revisado')" class="flex-1 rounded-lg border border-warning py-2 text-warning">Revisado (con correcciones)</button>
                  <button (click)="guardarRevision('aprobada')" class="flex-1 rounded-lg bg-primary py-2 text-primary-foreground">Aprobar</button>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Acceso al contenido (override manual del mentor) -->
        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-1">Acceso al contenido</h3>
          <p class="text-xs text-muted-foreground mb-4">Podés desbloquear o bloquear semanas manualmente. "Auto" restaura el desbloqueo secuencial normal.</p>
          <div class="space-y-1">
            @for (item of accesoCompleto(); track item.semana.id) {
              <div class="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                <span class="text-lg shrink-0">{{ item.desbloqueada ? '✅' : '🔒' }}</span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium">{{ item.semana.titulo }}</p>
                  <p class="text-xs text-muted-foreground">
                    {{ item.completadas }}/{{ item.total }} completadas
                    @if (item.tieneOverride) { <span class="text-primary">· Override manual</span> }
                  </p>
                </div>
                <div class="flex gap-2 shrink-0">
                  @if (item.tieneOverride) {
                    <button (click)="limpiarAcceso(item.semana.numero)"
                      class="rounded px-2 py-1 text-xs border border-border text-muted-foreground hover:bg-secondary">
                      Auto
                    </button>
                  }
                  @if (item.desbloqueada) {
                    <button (click)="bloquearSemana(item.semana.numero)"
                      class="rounded px-2 py-1 text-xs border border-destructive/50 text-destructive hover:bg-destructive/10">
                      Bloquear
                    </button>
                  } @else {
                    <button (click)="desbloquearSemana(item.semana.numero)"
                      class="rounded px-2 py-1 text-xs border border-primary/50 text-primary hover:bg-primary/10">
                      Desbloquear
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <div class="rounded-xl border border-warning/30 bg-warning/5 p-6">
          <h3 class="font-semibold text-warning mb-2">Notas internas</h3>
          <p class="text-sm text-muted-foreground">{{ a.notas }}</p>
        </div>
      </div>
    } @else {
      <p class="text-muted-foreground">Alumno no encontrado</p>
    }
  `,
})
export class PerfilAlumnoComponent implements OnInit {
  alumno = signal<Alumno | undefined>(undefined);
  revisando = signal<Tarea | null>(null);
  revisarForm = { feedback: '', aiResumen: '' };
  nuevaTarea = { tarea: '', modulo: '', link: '', urgencia: 'normal' as 'urgente' | 'alta' | 'normal' };

  calendlyUrl = '';

  constructor(
    private route: ActivatedRoute,
    public academy: AcademyDataService,
    public portal: PortalAlumnoService,
    private contenido: ContenidoService
  ) {}

  accesoCompleto = computed(() => {
    const a = this.alumno();
    if (!a) return [];
    return this.contenido.getAccesoCompleto(a.id);
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.alumno.set(this.academy.getAlumno(id ?? '1'));
    this.calendlyUrl = this.portal.calendlyUrl();
  }

  toggleCalendly(): void {
    this.portal.calendlyActivado() ? this.portal.desactivarCalendly() : this.portal.activarCalendly();
  }

  guardarCalendlyUrl(): void {
    if (this.calendlyUrl.trim()) this.portal.calendlyUrl.set(this.calendlyUrl.trim());
  }

  pct(a: Alumno): number {
    return Math.round((a.semanaActual / a.totalSemanas) * 100);
  }

  toggleStep(p: { id: number; completado: boolean }): void {
    p.completado = !p.completado;
    this.alumno.update((a) => (a ? { ...a } : a));
  }

  agregarTarea(): void {
    const a = this.alumno();
    if (!a || !this.nuevaTarea.tarea.trim()) return;
    this.academy.addProximoPaso(a.id, {
      tarea: this.nuevaTarea.tarea.trim(),
      modulo: this.nuevaTarea.modulo.trim() || undefined,
      link: this.nuevaTarea.link.trim() || undefined,
      urgencia: this.nuevaTarea.urgencia,
    });
    this.nuevaTarea = { tarea: '', modulo: '', link: '', urgencia: 'normal' };
    this.alumno.set(this.academy.getAlumno(a.id));
  }

  eliminarTarea(pasoId: number): void {
    const a = this.alumno();
    if (!a) return;
    this.academy.removeProximoPaso(a.id, pasoId);
    this.alumno.set(this.academy.getAlumno(a.id));
  }

  openRevisar(t: Tarea): void {
    this.revisando.set(t);
    this.revisarForm = { feedback: t.feedback ?? '', aiResumen: t.aiResumen ?? '' };
  }

  cancelRevisar(): void {
    this.revisando.set(null);
  }

  guardarRevision(estado: 'revisado' | 'aprobada'): void {
    const t = this.revisando();
    const a = this.alumno();
    if (t && a) {
      t.feedback = this.revisarForm.feedback;
      t.aiResumen = this.revisarForm.aiResumen;
      t.revisado = true;
      t.estado = estado;
      this.academy.updateTareaFeedback(a.id, t.id, { feedback: t.feedback, aiResumen: t.aiResumen, revisado: true, estado });
      this.alumno.update((x) => (x ? { ...x } : x));
    }
    this.revisando.set(null);
  }

  estadoTareaLabel(t: Tarea): string {
    if (t.estado === 'aprobada') return 'Aprobada';
    if (t.revisado || t.estado === 'revisado') return 'Revisado';
    return 'Revisar';
  }

  estadoTareaClass(t: Tarea): string {
    if (t.estado === 'aprobada') return 'bg-success/10 text-success';
    if (t.revisado || t.estado === 'revisado') return 'bg-warning/10 text-warning';
    return 'bg-primary/10 text-primary';
  }

  generarResumen(): void {
    this.revisarForm.aiResumen = this.academy.getAIResponse('resumen del entregable del alumno');
  }

  whatsappUrl(a: Alumno): string {
    const tel = (a.telefono || '').replace(/\s+/g, '').replace('+', '');
    return tel ? 'https://wa.me/' + tel : '#';
  }

  desbloquearSemana(semanaNumero: number): void {
    const a = this.alumno();
    if (a) this.contenido.desbloquearSemana(a.id, semanaNumero);
  }

  bloquearSemana(semanaNumero: number): void {
    const a = this.alumno();
    if (a) this.contenido.bloquearSemana(a.id, semanaNumero);
  }

  limpiarAcceso(semanaNumero: number): void {
    const a = this.alumno();
    if (a) this.contenido.limpiarAccesoManual(a.id, semanaNumero);
  }
}

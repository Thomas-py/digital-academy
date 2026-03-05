import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { TenantService } from '../../core/services/tenant.service';
import type { EventoCalendario } from '../../core/models/academy.models';
import { CardComponent, CardHeaderComponent } from '../../shared/ui';

type TipoEvento = EventoCalendario['tipo'];

interface EventoForm {
  titulo: string;
  fecha: string;    // date input (YYYY-MM-DD)
  hora: string;     // time input (HH:MM)
  tipo: TipoEvento;
  descripcion: string;
}

const TIPO_LABELS: Record<TipoEvento, string> = {
  presencial: 'Presencial',
  llamada_grupal: 'Llamada Grupal',
  clase_vivo: 'Clase en Vivo',
  otro: 'Otro',
};

const TIPO_ICONOS: Record<TipoEvento, string> = {
  presencial: '📍',
  llamada_grupal: '📞',
  clase_vivo: '🎬',
  otro: '📌',
};

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CardComponent, CardHeaderComponent],
  template: `
    <div class="space-y-6">

      <!-- Encabezado -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Calendario de Eventos</h1>
          <p class="text-sm text-muted-foreground mt-1">
            Los eventos que crees aquí aparecen en el portal del alumno en tiempo real.
          </p>
        </div>
        <button
          (click)="abrirFormNuevo()"
          class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          + Nuevo evento
        </button>
      </div>

      <!-- Google Calendar embed -->
      @if (calendarEmbedUrl) {
        <app-card variant="overflow" padding="none">
          <div class="p-4 border-b border-border flex items-center justify-between">
            <span class="font-semibold text-sm">Google Calendar sincronizado</span>
            <a routerLink="/admin/branding" class="text-xs text-primary hover:underline">Cambiar URL</a>
          </div>
          <div class="aspect-video min-h-[500px]">
            <iframe
              [src]="calendarEmbedUrl"
              class="w-full h-full min-h-[500px] border-0"
              frameborder="0"
              title="Google Calendar"
            ></iframe>
          </div>
        </app-card>
      } @else {
        <div class="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          <p class="mb-2">No hay un Google Calendar configurado para esta academia.</p>
          <a routerLink="/admin/branding" class="text-primary hover:underline font-medium">Configurar en Branding →</a>
        </div>
      }

      <!-- Formulario crear / editar -->
      @if (formVisible()) {
        <app-card padding="lg">
          <h3 class="font-semibold mb-4">{{ editandoId() ? 'Editar evento' : 'Nuevo evento' }}</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium mb-1">Título *</label>
              <input
                type="text"
                [(ngModel)]="form().titulo"
                placeholder="Ej: Live grupal Q&A"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Fecha *</label>
              <input
                type="date"
                [(ngModel)]="form().fecha"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Hora *</label>
              <input
                type="time"
                [(ngModel)]="form().hora"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tipo *</label>
              <select
                [(ngModel)]="form().tipo"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm bg-card"
              >
                @for (opt of tiposOpts; track opt.value) {
                  <option [value]="opt.value">{{ opt.icono }} {{ opt.label }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Descripción</label>
              <input
                type="text"
                [(ngModel)]="form().descripcion"
                placeholder="Opcional: sede, link, detalle..."
                class="w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>
          @if (errorForm()) {
            <p class="mt-3 text-sm text-destructive">{{ errorForm() }}</p>
          }
          <div class="flex gap-2 mt-4 justify-end">
            <button
              (click)="cancelar()"
              class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary"
            >Cancelar</button>
            <button
              (click)="guardar()"
              class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >{{ editandoId() ? 'Guardar cambios' : 'Crear evento' }}</button>
          </div>
        </app-card>
      }

      <!-- Lista de eventos -->
      @if (eventosFuturos().length > 0) {
        <app-card variant="overflow" padding="none">
          <app-card-header title="Próximos eventos">
            <span class="text-xs text-muted-foreground">{{ eventosFuturos().length }} programado{{ eventosFuturos().length !== 1 ? 's' : '' }}</span>
          </app-card-header>
          <div class="divide-y divide-border">
            @for (e of eventosFuturos(); track e.id) {
              <div class="flex items-start sm:items-center gap-4 p-4 hover:bg-secondary/30 flex-col sm:flex-row">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <span class="text-2xl shrink-0">{{ tipoIcono(e.tipo) }}</span>
                  <div class="min-w-0">
                    <p class="font-medium truncate">{{ e.titulo }}</p>
                    <p class="text-sm text-muted-foreground">{{ formatFecha(e.fecha) }}</p>
                    @if (e.descripcion) {
                      <p class="text-xs text-muted-foreground mt-0.5">{{ e.descripcion }}</p>
                    }
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="rounded-full px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary">
                    {{ tipoLabel(e.tipo) }}
                  </span>
                  @if (e.recordatorioActivo) {
                    <span class="text-xs text-success">🔔 Recordatorio activo</span>
                  }
                  <button
                    (click)="abrirFormEditar(e)"
                    class="rounded-lg border px-3 py-1 text-xs hover:bg-secondary"
                  >Editar</button>
                  <button
                    (click)="confirmarEliminar(e)"
                    class="rounded-lg border border-destructive/30 px-3 py-1 text-xs text-destructive hover:bg-destructive/10"
                  >Eliminar</button>
                </div>
              </div>
            }
          </div>
        </app-card>
      }

      @if (eventosVencidos().length > 0) {
        <app-card variant="overflow" padding="none">
          <app-card-header title="Eventos pasados">
            <span class="text-xs text-muted-foreground">{{ eventosVencidos().length }} pasado{{ eventosVencidos().length !== 1 ? 's' : '' }}</span>
          </app-card-header>
          <div class="divide-y divide-border">
            @for (e of eventosVencidos(); track e.id) {
              <div class="flex items-start sm:items-center gap-4 p-4 opacity-60 flex-col sm:flex-row">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <span class="text-2xl shrink-0">{{ tipoIcono(e.tipo) }}</span>
                  <div class="min-w-0">
                    <p class="font-medium truncate line-through">{{ e.titulo }}</p>
                    <p class="text-sm text-muted-foreground">{{ formatFecha(e.fecha) }}</p>
                  </div>
                </div>
                <button
                  (click)="confirmarEliminar(e)"
                  class="rounded-lg border border-destructive/30 px-3 py-1 text-xs text-destructive hover:bg-destructive/10 shrink-0"
                >Eliminar</button>
              </div>
            }
          </div>
        </app-card>
      }

      @if (academy.eventos().length === 0) {
        <app-card padding="lg">
          <div class="text-center py-8 text-muted-foreground">
            <p class="text-4xl mb-3">📅</p>
            <p class="font-medium">No hay eventos creados aún</p>
            <p class="text-sm mt-1">Creá el primer evento para que aparezca en el portal del alumno.</p>
          </div>
        </app-card>
      }

    </div>

    <!-- Modal confirmación eliminar -->
    @if (eventoAEliminar()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar evento?</h3>
          <p class="text-sm text-muted-foreground mb-4">
            "<strong>{{ eventoAEliminar()!.titulo }}</strong>" será removido del calendario del alumno.
          </p>
          <div class="flex gap-2 justify-end">
            <button
              (click)="eventoAEliminar.set(null)"
              class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary"
            >Cancelar</button>
            <button
              (click)="eliminar()"
              class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90"
            >Eliminar</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class EventosComponent implements OnInit {
  calendarEmbedUrl: SafeResourceUrl | null = null;

  constructor(
    public academy: AcademyDataService,
    private tenant: TenantService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const url = (this.tenant.branding().googleCalendarEmbedUrl ?? '').trim();
    if (url) {
      this.calendarEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }

  readonly tiposOpts = Object.entries(TIPO_LABELS).map(([value, label]) => ({
    value: value as TipoEvento,
    label,
    icono: TIPO_ICONOS[value as TipoEvento],
  }));

  formVisible = signal(false);
  editandoId = signal<number | null>(null);
  errorForm = signal('');
  eventoAEliminar = signal<EventoCalendario | null>(null);

  form = signal<EventoForm>({
    titulo: '',
    fecha: '',
    hora: '10:00',
    tipo: 'llamada_grupal',
    descripcion: '',
  });

  eventosFuturos = computed(() => {
    const now = new Date();
    return this.academy.eventos()
      .filter((e) => new Date(e.fecha) >= now)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  });

  eventosVencidos = computed(() => {
    const now = new Date();
    return this.academy.eventos()
      .filter((e) => new Date(e.fecha) < now)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  });

  abrirFormNuevo(): void {
    this.editandoId.set(null);
    this.errorForm.set('');
    this.form.set({ titulo: '', fecha: '', hora: '10:00', tipo: 'llamada_grupal', descripcion: '' });
    this.formVisible.set(true);
  }

  abrirFormEditar(e: EventoCalendario): void {
    const dt = new Date(e.fecha);
    const fecha = dt.toISOString().slice(0, 10);
    const hora = dt.toTimeString().slice(0, 5);
    this.editandoId.set(e.id);
    this.errorForm.set('');
    this.form.set({ titulo: e.titulo, fecha, hora, tipo: e.tipo, descripcion: e.descripcion ?? '' });
    this.formVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.formVisible.set(false);
    this.editandoId.set(null);
    this.errorForm.set('');
  }

  guardar(): void {
    const f = this.form();
    if (!f.titulo.trim()) { this.errorForm.set('El título es obligatorio.'); return; }
    if (!f.fecha) { this.errorForm.set('La fecha es obligatoria.'); return; }
    if (!f.hora) { this.errorForm.set('La hora es obligatoria.'); return; }

    const fechaISO = `${f.fecha}T${f.hora}:00`;

    if (this.editandoId()) {
      this.academy.updateEvento(this.editandoId()!, {
        titulo: f.titulo.trim(),
        fecha: fechaISO,
        tipo: f.tipo,
        descripcion: f.descripcion.trim() || undefined,
      });
    } else {
      this.academy.addEvento({
        titulo: f.titulo.trim(),
        fecha: fechaISO,
        tipo: f.tipo,
        descripcion: f.descripcion.trim() || undefined,
      });
    }

    this.cancelar();
  }

  confirmarEliminar(e: EventoCalendario): void {
    this.eventoAEliminar.set(e);
  }

  eliminar(): void {
    const e = this.eventoAEliminar();
    if (e) this.academy.removeEvento(e.id);
    this.eventoAEliminar.set(null);
  }

  tipoIcono(tipo: TipoEvento): string { return TIPO_ICONOS[tipo] ?? '📌'; }
  tipoLabel(tipo: TipoEvento): string { return TIPO_LABELS[tipo] ?? tipo; }

  formatFecha(iso: string): string {
    return new Date(iso).toLocaleDateString('es-AR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}

import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { ComunidadService } from '../../core/services/comunidad.service';
import { TenantService } from '../../core/services/tenant.service';
import type { Ticket } from '../../core/models/academy.models';

@Component({
  selector: 'app-portal-mensajes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (portal.alumno(); as a) {
      <div class="space-y-6 w-full">
        <div>
          <h1 class="text-2xl font-bold">Mensajes</h1>
          <p class="text-sm text-muted-foreground mt-1">Contactá a tu mentor. Te respondemos acá.</p>
        </div>

        <!-- Nuevo ticket -->
        <div class="rounded-xl border border-border bg-card p-5">
          @if (!mostrarForm()) {
            <button
              (click)="mostrarForm.set(true)"
              class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90"
            >+ Nueva conversación</button>
          } @else {
            <div class="space-y-3">
              <p class="font-medium text-sm">Nueva conversación</p>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="text-xs text-muted-foreground mb-1 block">Enviar a</label>
                  <select [(ngModel)]="nuevoAssignedTo" class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm">
                    <option value="">Grupo general</option>
                    @for (m of tenant.equipo(); track m.id) {
                      <option [value]="m.id">{{ m.nombre }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="text-xs text-muted-foreground mb-1 block">Categoría</label>
                  <select [(ngModel)]="nuevoCategoria" class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm">
                    <option value="consulta">Consulta</option>
                    <option value="contenido">Sobre el contenido</option>
                    <option value="tecnico">Problema técnico</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
              </div>
              <input
                [(ngModel)]="nuevoAsunto"
                placeholder="Asunto"
                class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
              />
              <textarea
                [(ngModel)]="nuevoMensaje"
                placeholder="Describí tu duda..."
                rows="3"
                class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm resize-none"
              ></textarea>
              <div class="flex gap-2">
                <button
                  (click)="crearTicket(a)"
                  [disabled]="!nuevoAsunto.trim() || !nuevoMensaje.trim()"
                  class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                >Enviar</button>
                <button (click)="cancelar()" class="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary">
                  Cancelar
                </button>
              </div>
            </div>
          }
        </div>

        <!-- Lista de tickets -->
        <div class="space-y-4">
          @for (t of misTickets(); track t.id) {
            <div class="rounded-xl border overflow-hidden"
              [class]="t.estado === 'abierto' ? 'border-primary/40' : 'border-border'">

              <!-- Header ticket -->
              <div class="flex items-center justify-between px-4 py-3 border-b"
                [class]="t.estado === 'abierto' ? 'bg-primary/5 border-primary/20' : 'bg-muted/30 border-border'">
                <div>
                  <p class="font-medium text-sm">{{ t.asunto }}</p>
                  <div class="flex items-center gap-2 mt-0.5">
                    @if (t.categoria) {
                      <span class="text-[10px] rounded px-1.5 py-0.5 bg-secondary capitalize text-muted-foreground">{{ t.categoria }}</span>
                    }
                    @if (asignadoNombre(t)) {
                      <span class="text-[10px] text-primary">Asignado a {{ asignadoNombre(t) }}</span>
                    }
                  </div>
                </div>
                <span class="text-xs font-medium shrink-0"
                  [class]="t.estado === 'abierto' ? 'text-warning' : 'text-muted-foreground'">
                  {{ t.estado === 'abierto' ? 'Abierto' : 'Cerrado' }}
                </span>
              </div>

              <!-- Mensajes (burbujas) -->
              <div class="p-4 space-y-3 max-h-64 overflow-y-auto bg-background">
                @for (m of t.mensajes; track m.id) {
                  <div class="flex gap-2" [class.flex-row-reverse]="m.autor === 'alumno'">
                    <div class="h-6 w-6 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0"
                      [class]="m.autor === 'alumno' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'">
                      {{ m.autor === 'alumno' ? a.avatar : mentorAvatar(t) }}
                    </div>
                    <div class="rounded-2xl px-3 py-2 max-w-[80%]"
                      [class]="m.autor === 'alumno' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-secondary text-foreground rounded-tl-sm'">
                      <p class="text-sm leading-snug">{{ m.texto }}</p>
                      <p class="text-[10px] opacity-60 mt-0.5">{{ formatTiempo(m.tiempo) }}</p>
                    </div>
                  </div>
                }
              </div>

              <!-- Responder -->
              @if (t.estado === 'abierto') {
                <div class="px-4 pb-4 flex gap-2 border-t border-border pt-3">
                  <input
                    [ngModel]="respuestas()[t.id] ?? ''"
                    (ngModelChange)="setRespuesta(t.id, $event)"
                    placeholder="Responder..."
                    class="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                    (keydown.enter)="responderTicket(t)"
                  />
                  <button
                    (click)="responderTicket(t)"
                    [disabled]="!(respuestas()[t.id]?.trim())"
                    class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                  >Enviar</button>
                </div>
              }
            </div>
          }

          @if (misTickets().length === 0) {
            <div class="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              <p class="text-3xl mb-2">💬</p>
              <p>Aún no tenés conversaciones. Abrí una arriba cuando tengas una duda.</p>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class PortalMensajesComponent {
  mostrarForm = signal(false);
  nuevoAsunto = '';
  nuevoMensaje = '';
  nuevoAssignedTo: number | string = '';
  nuevoCategoria: 'consulta' | 'tecnico' | 'contenido' | 'otro' = 'consulta';

  private _respuestas = signal<Record<number, string>>({});
  respuestas = this._respuestas.asReadonly();

  setRespuesta(ticketId: number, val: string): void {
    this._respuestas.update(r => ({ ...r, [ticketId]: val }));
  }

  misTickets = computed(() => {
    const a = this.portal.alumno();
    return a ? this.comunidad.getTicketsPorAlumno(a.id) : [];
  });

  constructor(
    public portal: PortalAlumnoService,
    public comunidad: ComunidadService,
    public tenant: TenantService,
  ) {}

  cancelar(): void {
    this.mostrarForm.set(false);
    this.nuevoAsunto = '';
    this.nuevoMensaje = '';
    this.nuevoAssignedTo = '';
    this.nuevoCategoria = 'consulta';
  }

  crearTicket(a: { id: number; nombre: string }): void {
    if (!this.nuevoAsunto.trim() || !this.nuevoMensaje.trim()) return;
    const assignedTo = this.nuevoAssignedTo === '' ? null : Number(this.nuevoAssignedTo);
    const ticket = this.comunidad.crearTicket(
      a.id,
      this.nuevoAsunto.trim(),
      this.nuevoMensaje.trim(),
      { assignedTo, categoria: this.nuevoCategoria, prioridad: 'normal' }
    );
    this.comunidad.addNotificacion({
      tipo: 'info',
      mensaje: `${a.nombre} abrió un ticket`,
      sub: this.nuevoAsunto.slice(0, 50),
      ticketId: ticket.id,
      alumnoId: a.id,
    });
    this.cancelar();
    this.pedirNotificacion('Tu duda fue enviada. Te avisamos cuando el mentor responda.');
  }

  responderTicket(t: Ticket): void {
    const txt = this._respuestas()[t.id]?.trim();
    if (!txt) return;
    this.comunidad.addMensaje(t.id, 'alumno', txt);
    const a = this.portal.alumno();
    if (a) {
      this.comunidad.addNotificacion({
        tipo: 'info',
        mensaje: `${a.nombre} respondió en un ticket`,
        sub: t.asunto,
        ticketId: t.id,
        alumnoId: a.id,
      });
    }
    this.setRespuesta(t.id, '');
  }

  asignadoNombre(t: Ticket): string {
    if (!t.assignedTo) return '';
    return this.tenant.equipo().find(m => m.id === t.assignedTo)?.nombre ?? '';
  }

  mentorAvatar(t: Ticket): string {
    if (t.assignedTo) {
      return this.tenant.equipo().find(m => m.id === t.assignedTo)?.avatar ?? 'M';
    }
    return this.tenant.equipo()[0]?.avatar ?? 'M';
  }

  formatTiempo(iso: string): string {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    if (diff < 60000) return 'Ahora';
    if (diff < 3600000) return `hace ${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return `hace ${Math.floor(diff / 3600000)} h`;
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  pedirNotificacion(msg: string): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('AcademyOS', { body: msg });
    }
  }
}

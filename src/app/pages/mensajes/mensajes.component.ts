import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ComunidadService } from '../../core/services/comunidad.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { TenantService } from '../../core/services/tenant.service';
import { AuthService } from '../../core/services/auth.service';
import type { Ticket } from '../../core/models/academy.models';

@Component({
  selector: 'app-mensajes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Mensajes y tickets</h1>
        <p class="text-sm text-muted-foreground mt-1">Chat directo con alumnos · Cerrá el ticket cuando esté resuelto</p>
      </div>

      <div class="grid gap-6 lg:grid-cols-3 items-start">

        <!-- Lista de tickets -->
        <div class="lg:col-span-1 space-y-2">
          <div class="flex gap-1 mb-3 p-1 rounded-lg bg-muted">
            @for (f of filtros; track f.key) {
              <button
                (click)="filtro.set(f.key)"
                class="flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
                [class]="filtro() === f.key ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'"
              >{{ f.label }}</button>
            }
          </div>

          @for (t of ticketsFiltrados(); track t.id) {
            <button
              (click)="seleccionar(t)"
              class="w-full rounded-xl border p-3 text-left transition-colors"
              [class]="ticketSeleccionado()?.id === t.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/40'"
            >
              <div class="flex items-start gap-2.5">
                <div class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-muted">
                  {{ alumnoDeTicket(t)?.avatar ?? '?' }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between gap-1 mb-0.5">
                    <span class="text-sm font-semibold truncate">{{ alumnoDeTicket(t)?.nombre ?? 'Alumno' }}</span>
                    <div class="flex items-center gap-1 shrink-0">
                      @if (t.prioridad === 'alta') {
                        <span class="text-[9px] font-bold text-destructive">URGENTE</span>
                      }
                      <span class="rounded px-1.5 py-0.5 text-[10px] font-medium"
                        [class]="t.estado === 'abierto' ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground'">
                        {{ t.estado === 'abierto' ? '●' : '○' }}
                      </span>
                    </div>
                  </div>
                  <p class="text-xs text-muted-foreground truncate">{{ t.asunto }}</p>
                  <div class="flex items-center gap-2 mt-1">
                    @if (t.categoria) {
                      <span class="text-[10px] rounded px-1.5 py-0.5 bg-secondary text-muted-foreground capitalize">{{ t.categoria }}</span>
                    }
                    @if (asignadoNombre(t)) {
                      <span class="text-[10px] text-primary truncate">→ {{ asignadoNombre(t) }}</span>
                    } @else {
                      <span class="text-[10px] text-muted-foreground">Grupo general</span>
                    }
                  </div>
                </div>
              </div>
            </button>
          }

          @if (ticketsFiltrados().length === 0) {
            <div class="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No hay tickets en esta vista
            </div>
          }
        </div>

        <!-- Detalle del ticket -->
        <div class="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden flex flex-col min-h-[500px]">
          @if (ticketSeleccionado(); as t) {

            <!-- Header -->
            <div class="p-4 border-b border-border space-y-2">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="font-semibold">{{ t.asunto }}</h3>
                  <p class="text-sm text-muted-foreground">
                    Con {{ alumnoDeTicket(t)?.nombre }} ·
                    <a [routerLink]="['/estudiantes', t.alumnoId]" class="text-primary hover:underline">Ver perfil</a>
                  </p>
                </div>
                @if (t.estado === 'abierto') {
                  <button (click)="cerrar(t.id)" class="shrink-0 rounded-lg border border-destructive/50 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10">Cerrar ticket</button>
                }
              </div>
              <!-- Fila de metadatos + asignación -->
              <div class="flex flex-wrap items-center gap-2">
                @if (t.categoria) {
                  <span class="text-xs rounded-full px-2.5 py-0.5 bg-secondary capitalize">{{ t.categoria }}</span>
                }
                @if (t.prioridad === 'alta') {
                  <span class="text-xs rounded-full px-2.5 py-0.5 bg-destructive/10 text-destructive font-medium">Alta prioridad</span>
                }
                <!-- Dropdown asignar -->
                @if (t.estado === 'abierto') {
                  <div class="flex items-center gap-1.5 ml-auto">
                    <span class="text-xs text-muted-foreground">Asignar a:</span>
                    <select
                      [ngModel]="t.assignedTo ?? ''"
                      (ngModelChange)="reasignar(t.id, $event)"
                      class="rounded-lg border border-border bg-card px-2 py-1 text-xs"
                    >
                      <option value="">Grupo general</option>
                      @for (m of tenant.equipo(); track m.id) {
                        <option [value]="m.id">{{ m.nombre }}</option>
                      }
                    </select>
                  </div>
                } @else {
                  @if (asignadoNombre(t)) {
                    <span class="ml-auto text-xs text-muted-foreground">Asignado a {{ asignadoNombre(t) }}</span>
                  }
                }
              </div>
            </div>

            <!-- Mensajes -->
            <div class="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/20">
              @for (m of t.mensajes; track m.id) {
                <div class="flex gap-2.5" [class.flex-row-reverse]="m.autor === 'mentor'">
                  <div class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    [class]="m.autor === 'mentor' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'">
                    {{ m.autor === 'mentor' ? (mentorActual?.avatar ?? 'M') : (alumnoDeTicket(t)?.avatar ?? 'A') }}
                  </div>
                  <div class="rounded-2xl px-3.5 py-2.5 max-w-[78%] space-y-1"
                    [class]="m.autor === 'mentor' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-card border border-border rounded-tl-sm'">
                    <p class="text-sm leading-snug">{{ m.texto }}</p>
                    <p class="text-[10px] opacity-60">{{ formatTime(m.tiempo) }}</p>
                  </div>
                </div>
              }
            </div>

            <!-- Input respuesta -->
            @if (t.estado === 'abierto') {
              <div class="p-4 border-t border-border flex gap-2">
                <input
                  [(ngModel)]="mensajeNuevo"
                  type="text"
                  placeholder="Responder..."
                  class="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  (keydown.enter)="enviar()"
                />
                <button
                  (click)="enviar()"
                  [disabled]="!mensajeNuevo.trim()"
                  class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                >Enviar</button>
              </div>
            }

          } @else {
            <div class="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground p-8 text-center">
              <span class="text-4xl">💬</span>
              <p class="text-sm">Seleccioná un ticket para ver la conversación</p>
            </div>
          }
        </div>

      </div>
    </div>
  `,
})
export class MensajesComponent {
  filtro = signal<'abiertos' | 'mios' | 'todos'>('abiertos');
  ticketSeleccionado = signal<Ticket | null>(null);
  mensajeNuevo = '';

  readonly filtros = [
    { key: 'abiertos' as const, label: 'Abiertos' },
    { key: 'mios' as const, label: 'Míos' },
    { key: 'todos' as const, label: 'Todos' },
  ];

  mentorActual = this.tenant.equipo().find(m => m.email === this.auth.user()?.email) ?? null;

  ticketsFiltrados = computed(() => {
    const list = this.comunidad.tickets();
    const f = this.filtro();
    if (f === 'abiertos') return list.filter((t) => t.estado === 'abierto');
    if (f === 'mios') return list.filter((t) => t.assignedTo === this.mentorActual?.id);
    return list;
  });

  constructor(
    public comunidad: ComunidadService,
    public academy: AcademyDataService,
    public tenant: TenantService,
    private auth: AuthService,
  ) {}

  alumnoDeTicket(t: Ticket) {
    return this.academy.getAlumno(t.alumnoId);
  }

  asignadoNombre(t: Ticket): string {
    if (!t.assignedTo) return '';
    return this.tenant.equipo().find(m => m.id === t.assignedTo)?.nombre ?? '';
  }

  seleccionar(t: Ticket): void {
    this.ticketSeleccionado.set(t);
  }

  reasignar(ticketId: number, value: string | number): void {
    const assignedTo = value === '' ? null : Number(value);
    this.comunidad.asignarTicket(ticketId, assignedTo);
    const updated = this.comunidad.getTicket(ticketId);
    this.ticketSeleccionado.set(updated ?? null);
  }

  enviar(): void {
    const t = this.ticketSeleccionado();
    const txt = this.mensajeNuevo.trim();
    if (!t || !txt) return;
    this.comunidad.addMensaje(t.id, 'mentor', txt);
    this.mensajeNuevo = '';
    const updated = this.comunidad.getTicket(t.id);
    this.ticketSeleccionado.set(updated ?? null);
  }

  cerrar(ticketId: number): void {
    this.comunidad.cerrarTicket(ticketId);
    this.ticketSeleccionado.set(null);
  }

  formatTime(iso: string): string {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    if (diff < 86400000) return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
}

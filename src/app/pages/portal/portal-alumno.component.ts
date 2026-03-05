import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { ComunidadService } from '../../core/services/comunidad.service';
import type { Alumno, Tarea } from '../../core/models/academy.models';
import type { Ticket } from '../../core/models/academy.models';

@Component({
  selector: 'app-portal-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (alumno(); as a) {
      <div class="min-h-screen bg-background">
        <header class="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-card/90 px-6">
          <div class="flex items-center gap-3"><span class="font-bold">AcademyOS</span></div>
          <div class="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium">{{ a.moduloActual }}</div>
          <div class="flex items-center gap-3">
            <div class="relative">
              <button (click)="notifAlumnoOpen.set(!notifAlumnoOpen())" class="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-secondary">🔔
                @if (comunidad.countNoLeidasAlumno(a.id) > 0) {
                  <span class="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive flex items-center justify-center text-[10px] font-bold text-white">{{ comunidad.countNoLeidasAlumno(a.id) }}</span>
                }
              </button>
              @if (notifAlumnoOpen()) {
                <div class="absolute right-0 top-full mt-2 w-72 rounded-xl border border-border bg-card shadow-lg z-50 overflow-hidden">
                  <div class="p-3 border-b border-border font-semibold text-sm">Notificaciones</div>
                  @for (n of comunidad.getNotifsAlumno(a.id); track n.id) {
                    <button (click)="comunidad.marcarNotifAlumnoLeida(a.id, n.id)" [ngClass]="!n.leida ? 'bg-primary/5' : ''" class="block w-full p-3 hover:bg-secondary border-b last:border-0 text-left">
                      <p class="text-sm font-medium">{{ n.mensaje }}</p>
                      <p class="text-xs text-muted-foreground">{{ n.sub }}</p>
                    </button>
                  }
                  @if (comunidad.getNotifsAlumno(a.id).length === 0) {
                    <p class="p-4 text-sm text-muted-foreground text-center">Sin notificaciones</p>
                  }
                </div>
              }
            </div>
            <span class="text-sm font-semibold">{{ a.nombre }}</span>
            <button (click)="auth.logout()" class="text-xs text-muted-foreground">Salir</button>
          </div>
        </header>

        <main class="max-w-4xl mx-auto p-6 space-y-6">
          <div class="rounded-xl border border-border bg-card p-6 border-t-4 border-t-primary">
            <h2 class="text-xl font-bold">¡Hola, {{ a.nombre.split(' ')[0] }}! 👋</h2>
            <p class="text-sm text-muted-foreground mt-1">{{ a.moduloActual }}</p>
            <div class="mt-6">
              <p class="text-xs font-semibold text-muted-foreground mb-1">Onboarding {{ academy.getOnboardingPct(a) }}%</p>
              <div class="h-2 rounded-full bg-muted overflow-hidden"><div class="h-full rounded-full bg-primary" [style.width.%]="academy.getOnboardingPct(a)"></div></div>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-3">
            <div class="rounded-xl border border-border bg-card p-6"><p class="text-xl font-bold">Sem. {{ a.semanaActual }}</p><p class="text-xs text-muted-foreground">Módulo actual</p></div>
            <div class="rounded-xl border border-border bg-card p-6"><p class="text-xl font-bold" [style.color]="a.pagos.estado==='Al día'?'var(--success)':'var(--destructive)'">\${{ a.pagos.totalPagado | number }}</p><p class="text-xs text-muted-foreground">Abonado</p></div>
            <div class="rounded-xl border border-border bg-card p-6"><p class="text-xl font-bold">{{ countPendientes(a) }}</p><p class="text-xs text-muted-foreground">Tareas pendientes</p></div>
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Documentos disponibles</h3>
            <p class="text-sm text-muted-foreground mb-4">Descargá, completá y entregá para revisión</p>
            @for (d of academy.documentos; track d.id) {
              <div class="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div><p class="font-medium text-sm">{{ d.nombre }}</p><p class="text-xs text-muted-foreground">{{ d.descripcion }} · {{ d.modulo }}</p></div>
                <a [href]="d.url" target="_blank" class="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-secondary">Abrir</a>
              </div>
            }
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Centro de Entregables</h3>
            <div class="flex gap-2 mb-4">
              <input type="text" [(ngModel)]="submitLink" placeholder="Pegá el link de tu Drive..." class="flex-1 rounded-lg border px-4 py-2">
              <button (click)="submitEntregable()" class="rounded-lg bg-primary px-4 py-2 text-primary-foreground">Enviar</button>
            </div>
            @if (a.tareas.length === 0) { <p class="text-muted-foreground text-sm">Sin entregables</p> }
            @else {
              @for (t of a.tareas; track t.id) {
                <div class="flex items-center gap-4 py-3 border-b last:border-0">
                  <span class="h-2.5 w-2.5 rounded-full shrink-0" [ngClass]="estadoEntregableDot(t)"></span>
                  <span class="flex-1 text-sm">{{ t.modulo }}</span>
                  @if (t.feedback) { <span class="text-xs text-muted-foreground">· {{ t.feedback.slice(0,40) }}{{ t.feedback.length > 40 ? '...' : '' }}</span> }
                  <span class="text-xs font-medium" [ngClass]="estadoEntregableTexto(t)">{{ estadoEntregableLabel(t) }}</span>
                </div>
              }
            }
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Hoja de Ruta</h3>
            @for (p of a.proximosPasos; track p.id) {
              <div class="flex items-center gap-3 py-3 border-b last:border-0" [class.opacity-60]="p.completado">
                <span (click)="checkTask(p)" class="cursor-pointer w-5 h-5 rounded border-2 flex items-center justify-center text-xs" [ngClass]="p.completado?'border-success bg-success/10':'border-primary/40'">{{ p.completado ? '✓' : '' }}</span>
                <div class="flex-1"><p class="text-sm font-medium" [class.line-through]="p.completado">{{ p.tarea }}</p><p class="text-xs text-muted-foreground">{{ p.descripcion }}</p></div>
                @if (p.link) { <a [href]="p.link" target="_blank" class="text-primary hover:underline text-xs shrink-0">Ver documento</a> }
              </div>
            }
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Comunidad</h3>
            <p class="text-sm text-muted-foreground mb-4">Canales por tópico · Sin salir de la plataforma</p>
            <div class="flex gap-2 mb-4">
              @for (c of comunidad.canales; track c.id) {
                <button (click)="canalActivo.set(c.id)" [class.bg-primary]="canalActivo() === c.id" [class.text-primary-foreground]="canalActivo() === c.id" class="rounded-lg border px-3 py-1.5 text-sm">{{ c.icono }} {{ c.nombre }}</button>
              }
            </div>
            <div class="space-y-3 max-h-48 overflow-y-auto">
              @for (p of postsCanal(); track p.id) {
                <div class="flex gap-2 text-sm py-2 border-b last:border-0" [class.border-l-2]="p.tipo === 'mentor'" [class.border-l-primary]="p.tipo === 'mentor'" [class.pl-2]="p.tipo === 'mentor'">
                  <span class="font-semibold shrink-0">{{ p.avatar }}</span>
                  <div><span class="font-medium">{{ p.autor }}</span><span class="text-muted-foreground"> · {{ p.tiempo }}</span><p class="text-muted-foreground">{{ p.texto }}</p></div>
                </div>
              }
            </div>
            <div class="flex gap-2 mt-4">
              <input [(ngModel)]="nuevoPost" placeholder="Escribir..." class="flex-1 rounded-lg border px-3 py-2 text-sm" (keydown.enter)="publicar()" />
              <button (click)="publicar()" [disabled]="!nuevoPost.trim()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">Publicar</button>
            </div>
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Contactar mentor</h3>
            <p class="text-sm text-muted-foreground mb-4">Escribinos tu duda. Se crea un ticket y te respondemos acá. Te avisamos cuando haya novedades.</p>
            @if (!mostrarNuevoTicket()) {
              <button (click)="abrirNuevoTicket()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">Nueva conversación</button>
            } @else {
              <div class="space-y-2 mb-4 p-3 rounded-lg bg-muted/50">
                <input [(ngModel)]="nuevoTicketAsunto" placeholder="Asunto (ej: Duda sobre Módulo 2)" class="w-full rounded border px-3 py-2 text-sm" />
                <textarea [(ngModel)]="nuevoTicketMensaje" placeholder="Tu mensaje..." rows="2" class="w-full rounded border px-3 py-2 text-sm"></textarea>
                <div class="flex gap-2">
                  <button (click)="crearTicket()" [disabled]="!nuevoTicketAsunto.trim() || !nuevoTicketMensaje.trim()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">Enviar</button>
                  <button (click)="cerrarNuevoTicket()" class="rounded-lg border px-4 py-2 text-sm">Cancelar</button>
                </div>
              </div>
            }
            <div class="space-y-3 mt-4">
              @for (t of misTickets(); track t.id) {
                <div class="rounded-lg border p-4" [ngClass]="t.estado === 'abierto' ? 'border-primary/50' : ''">
                  <div class="flex justify-between items-center mb-2">
                    <span class="font-medium">{{ t.asunto }}</span>
                    <span class="text-xs" [ngClass]="t.estado === 'abierto' ? 'text-warning' : 'text-muted-foreground'">{{ t.estado === 'abierto' ? 'Abierto' : 'Cerrado' }}</span>
                  </div>
                  <div class="space-y-2 max-h-32 overflow-y-auto text-sm mb-3">
                    @for (m of t.mensajes; track m.id) {
                      <div [class.text-right]="m.autor === 'alumno'" [class.text-primary]="m.autor === 'mentor'">
                        <span [ngClass]="m.autor === 'alumno' ? 'bg-primary/10 px-2 py-1 rounded' : ''">{{ m.texto }}</span>
                      </div>
                    }
                  </div>
                  @if (t.estado === 'abierto') {
                    <div class="flex gap-2">
                      <input [(ngModel)]="respuestasTicket[t.id]" placeholder="Responder..." class="flex-1 rounded border px-3 py-2 text-sm" />
                      <button (click)="responderTicket(t)" [disabled]="!respuestasTicket[t.id]?.trim()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">Enviar</button>
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <div class="rounded-xl border border-border bg-card p-6">
            <h3 class="font-semibold mb-4">Progreso del Programa</h3>
            <ng-container *ngFor="let m of getModules()">
              <div class="flex items-center gap-3 py-2" [ngClass]="{'bg-accent': m.sem===a.semanaActual}">
                <span class="text-lg">{{ m.icon }}</span>
                <span class="flex-1 text-sm">Sem. {{ m.sem }}: {{ m.name }}</span>
                <span class="text-xs" [ngClass]="moduleStatus(m,a)">{{ moduleLabel(m,a) }}</span>
              </div>
            </ng-container>
          </div>
        </main>
      </div>
    }
  `,
})
export class PortalAlumnoComponent implements OnInit {
  readonly MODULES = [
    { sem: 1, icon: '👋', name: 'Bienvenida' },
    { sem: 2, icon: '🎯', name: 'Nicho' },
    { sem: 3, icon: '💎', name: 'Propuesta de Valor' },
    { sem: 4, icon: '🚀', name: 'Oferta Irresistible' },
    { sem: 5, icon: '📣', name: 'Lanzamiento' },
    { sem: 6, icon: '🤝', name: 'Ventas' },
    { sem: 7, icon: '⚙️', name: 'Sistemas' },
    { sem: 8, icon: '🏆', name: 'Escala' },
  ];
  alumno = signal<Alumno | undefined>(undefined);
  submitLink = '';
  toast = signal<string | null>(null);
  canalActivo = signal<'presentaciones' | 'dudas' | 'resultados'>('presentaciones');
  nuevoPost = '';
  mostrarNuevoTicketForm = false;
  nuevoTicketAsunto = '';
  nuevoTicketMensaje = '';
  respuestasTicket: Record<number, string> = {};
  notifAlumnoOpen = signal(false);

  comunidad = this.comunidadSvc;

  postsCanal = computed(() => this.comunidad.getPostsByCanal(this.canalActivo()));
  misTickets = computed(() => {
    const a = this.alumno();
    return a ? this.comunidad.getTicketsPorAlumno(a.id) : [];
  });

  constructor(public auth: AuthService, public academy: AcademyDataService, private comunidadSvc: ComunidadService) {}

  ngOnInit(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    const user = this.auth.user();
    let a = this.academy.getAlumno(user?.alumnoId ?? 1);
    if (!a) {
      const dyn = this.academy.getDynamicStudents().find((d) => d.alumnoId === user?.alumnoId);
      if (dyn)
        a = this.createFallbackAlumno(dyn);
    }
    this.alumno.set(a);
  }

  private createFallbackAlumno(dyn: { nombre: string; avatar: string; alumnoId: number }): Alumno {
    return {
      id: dyn.alumnoId,
      nombre: dyn.nombre,
      email: this.auth.user()?.email ?? '',
      telefono: '',
      avatar: dyn.avatar,
      color: '#6366f1',
      ingreso: 'Hoy',
      programa: 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 1: Bienvenida',
      semanaActual: 1,
      totalSemanas: 8,
      pagos: { tipo: 'Pago único', estado: 'Al día', totalPagado: 3000, totalPrograma: 3000, cuotaActual: 1, totalCuotas: 1, montoCuota: 3000, proximoPago: null },
      onboarding: { usuarioCreado: true, contratoFirmado: false, llamadaAgendada: false, materialInicial: false },
      tareas: [],
      proximosPasos: [
        { id: 1, tarea: 'Firmar contrato digital', completado: false, descripcion: 'Revisá y firmá.', modulo: 'Onboarding', urgencia: 'urgente' },
        { id: 2, tarea: 'Ver módulo de bienvenida', completado: false, descripcion: 'Video 20 min.', modulo: 'Módulo 1', urgencia: 'alta' },
        { id: 3, tarea: 'Agendar Clarity Session', completado: false, descripcion: 'Llamada 30 min.', modulo: 'Onboarding', urgencia: 'alta' },
      ],
      notas: '',
    };
  }

  countPendientes(a: Alumno): number { return a.proximosPasos.filter((p) => !p.completado).length; }
  getModules() { return this.MODULES; }
  moduleStatus(m: { sem: number }, a: Alumno): string {
    if (m.sem < a.semanaActual) return 'text-success';
    if (m.sem === a.semanaActual) return 'text-primary';
    return 'text-muted-foreground';
  }
  moduleLabel(m: { sem: number }, a: Alumno): string {
    if (m.sem < a.semanaActual) return '✓';
    if (m.sem === a.semanaActual) return 'Actual';
    return '🔒';
  }
  checkTask(p: { completado: boolean }): void {
    p.completado = !p.completado;
    this.alumno.update((a) => (a ? { ...a } : a));
  }

  mostrarNuevoTicket(): boolean { return this.mostrarNuevoTicketForm; }
  abrirNuevoTicket(): void { this.mostrarNuevoTicketForm = true; }
  cerrarNuevoTicket(): void { this.mostrarNuevoTicketForm = false; this.nuevoTicketAsunto = ''; this.nuevoTicketMensaje = ''; }

  publicar(): void {
    const a = this.alumno();
    const txt = this.nuevoPost.trim();
    if (!a || !txt) return;
    this.comunidad.addPost(this.canalActivo(), a.nombre, a.avatar, a.id, txt, 'alumno');
    this.nuevoPost = '';
  }

  crearTicket(): void {
    const a = this.alumno();
    if (!a || !this.nuevoTicketAsunto.trim() || !this.nuevoTicketMensaje.trim()) return;
    const ticket = this.comunidad.crearTicket(a.id, this.nuevoTicketAsunto.trim(), this.nuevoTicketMensaje.trim());
    this.comunidad.addNotificacion({ tipo: 'info', mensaje: `${a.nombre} abrió un ticket`, sub: this.nuevoTicketAsunto.slice(0, 50), ticketId: ticket.id, alumnoId: a.id });
    this.cerrarNuevoTicket();
    this.pedirNotificacion('Tu duda fue enviada. Te avisamos cuando el mentor responda.');
  }

  responderTicket(t: Ticket): void {
    const txt = this.respuestasTicket[t.id]?.trim();
    if (!txt) return;
    this.comunidad.addMensaje(t.id, 'alumno', txt);
    const a = this.alumno();
    if (a) this.comunidad.addNotificacion({ tipo: 'info', mensaje: `${a.nombre} respondió en un ticket`, sub: t.asunto, ticketId: t.id, alumnoId: a.id });
    this.respuestasTicket[t.id] = '';
  }

  estadoEntregableLabel(t: Tarea): string {
    if (t.estado === 'aprobada') return 'Aprobada';
    if (t.revisado || t.estado === 'revisado') return 'Revisado';
    return 'En revisión';
  }
  estadoEntregableDot(t: Tarea): string {
    if (t.estado === 'aprobada') return 'bg-success';
    if (t.revisado || t.estado === 'revisado') return 'bg-warning';
    return 'bg-muted-foreground';
  }
  estadoEntregableTexto(t: Tarea): string {
    if (t.estado === 'aprobada') return 'text-success';
    if (t.revisado || t.estado === 'revisado') return 'text-warning';
    return 'text-muted-foreground';
  }

  pedirNotificacion(msg: string): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('AcademyOS', { body: msg });
    }
  }

  submitEntregable(): void {
    const a = this.alumno();
    if (!a || !this.submitLink.trim()) return;
    if (!this.submitLink.startsWith('http')) {
      this.toast.set('Link inválido');
      setTimeout(() => this.toast.set(null), 2000);
      return;
    }
    a.tareas.unshift({
      id: Date.now(),
      modulo: a.moduloActual,
      link: this.submitLink,
      revisado: false,
      fecha: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }),
    });
    this.submitLink = '';
    this.alumno.set({ ...a });
  }
}

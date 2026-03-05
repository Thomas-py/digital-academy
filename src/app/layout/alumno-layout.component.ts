import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AcademyDataService } from '../core/services/academy-data.service';
import { ComunidadService } from '../core/services/comunidad.service';
import { PortalAlumnoService } from '../core/services/portal-alumno.service';

@Component({
  selector: 'app-alumno-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    @if (portal.alumno(); as a) {
      <div class="min-h-screen bg-background">
        <aside class="fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-border bg-card">
          <a routerLink="/portal/inicio" class="flex items-center gap-3 px-6 py-5 border-b border-border hover:bg-secondary/30">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"/></svg>
            </div>
            <div>
              <span class="text-base font-bold text-foreground">AcademyOS</span>
              <p class="text-xs text-muted-foreground">Mi aprendizaje</p>
            </div>
          </a>
          <nav class="flex-1 px-3 py-4 overflow-y-auto">
            <a routerLink="/portal/inicio" routerLinkActive="bg-primary/10 text-primary" [routerLinkActiveOptions]="{exact: true}"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Inicio</a>
            <a routerLink="/portal/progreso" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Mi progreso</a>
            <a routerLink="/portal/tareas" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Mis Tareas</a>
            <a routerLink="/portal/clases" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Clases grabadas</a>
            <a routerLink="/portal/agendar" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Agendar llamada</a>
            <a routerLink="/portal/calendario" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Calendario</a>
            <a routerLink="/portal/comunidad" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Comunidad</a>
            <a routerLink="/portal/mensajes" routerLinkActive="bg-primary/10 text-primary"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Mensajes</a>
          </nav>
          <div class="border-t border-border px-6 py-4 flex items-center gap-3">
            <div class="h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold text-white" [style.background]="a.color">{{ a.avatar }}</div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold truncate">{{ a.nombre }}</p>
              <p class="text-xs text-muted-foreground">Alumno</p>
            </div>
            <button (click)="auth.logout()" class="text-xs text-muted-foreground hover:text-destructive">Salir</button>
          </div>
        </aside>
        <div class="pl-64">
          <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur-sm">
            <div class="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium">{{ a.moduloActual }}</div>
            <div class="flex items-center gap-3">
              <div class="relative" #notifPanel>
                <button type="button" (click)="toggleNotif()" class="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-secondary">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                  @if (comunidad.countNoLeidasAlumno(a.id) > 0) {
                    <span class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-destructive flex items-center justify-center text-[11px] font-bold text-white px-1">{{ comunidad.countNoLeidasAlumno(a.id) > 9 ? '9+' : comunidad.countNoLeidasAlumno(a.id) }}</span>
                  }
                </button>
                @if (notifOpen()) {
                  <div class="absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-card shadow-xl z-[100] overflow-hidden">
                    <div class="p-3 border-b border-border font-semibold text-sm">Notificaciones</div>
                    <div class="max-h-64 overflow-y-auto">
                      @for (n of comunidad.getNotifsAlumno(a.id); track n.id) {
                        <button (click)="comunidad.marcarNotifAlumnoLeida(a.id, n.id)" [ngClass]="!n.leida ? 'bg-primary/5' : ''" class="block w-full p-3 hover:bg-muted/50 border-b last:border-0 text-left">
                          <p class="text-sm font-medium">{{ n.mensaje }}</p>
                          <p class="text-xs text-muted-foreground">{{ n.sub }}</p>
                        </button>
                      }
                    </div>
                    @if (comunidad.getNotifsAlumno(a.id).length === 0) {
                      <p class="p-4 text-sm text-muted-foreground text-center">Sin notificaciones</p>
                    }
                  </div>
                }
              </div>
            </div>
          </header>
          <main class="p-6">
            <router-outlet />
          </main>
        </div>
      </div>
    }
  `,
})
export class AlumnoLayoutComponent implements OnInit {
  notifOpen = signal(false);

  constructor(
    public auth: AuthService,
    public academy: AcademyDataService,
    public comunidad: ComunidadService,
    public portal: PortalAlumnoService
  ) {}

  ngOnInit(): void {
    const user = this.auth.user();
    let a = this.academy.getAlumno(user?.alumnoId ?? 1);
    if (!a) {
      const dyn = this.academy.getDynamicStudents().find((d) => d.alumnoId === user?.alumnoId);
      if (dyn)
        a = this.createFallbackAlumno(dyn);
    }
    this.portal.setAlumno(a);
  }

  toggleNotif(): void {
    this.notifOpen.update((v) => !v);
  }

  private createFallbackAlumno(dyn: { nombre: string; avatar: string; alumnoId: number }) {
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
    } as import('../core/models/academy.models').Alumno;
  }
}

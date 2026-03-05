import { Component, OnInit, signal, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { TenantService } from '../core/services/tenant.service';
import { ComunidadService } from '../core/services/comunidad.service';

@Component({
  selector: 'app-mentor-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen bg-background">
      <aside class="fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-border bg-card">
        <a routerLink="/dashboard" class="flex items-center gap-3 px-6 py-5 border-b border-border hover:bg-secondary/30">
          @if (tenant.branding().logoUrl) {
            <img [src]="tenant.branding().logoUrl" alt="Logo" class="h-9 w-9 object-contain">
          } @else {
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"/></svg>
            </div>
          }
          <div>
            <span class="text-base font-bold text-foreground">{{ tenant.branding().nombreAcademia }}</span>
            <p class="text-xs text-muted-foreground">Plataforma de Academia</p>
          </div>
        </a>
        <nav class="flex-1 px-3 py-4">
          <a routerLink="/dashboard" routerLinkActive="bg-primary/10 text-primary" [routerLinkActiveOptions]="{exact: true}"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Dashboard</a>
          <a routerLink="/estudiantes/nuevo" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Nuevo Alumno</a>
          <a routerLink="/estudiantes" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Alumnos</a>
          <a routerLink="/centro-control" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Centro de Control</a>
          <a routerLink="/tareas" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Asignar Tareas</a>
          <a routerLink="/documentos" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Documentos</a>
          <a routerLink="/progreso" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Hoja de Ruta</a>
          <a routerLink="/comunidad" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Comunidad</a>
          <a routerLink="/mensajes" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Mensajes</a>
          <a routerLink="/clase" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Contenido</a>
          <a routerLink="/calendario" routerLinkActive="bg-primary/10 text-primary"
            class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Calendario</a>
          @if (auth.isOwner()) {
            <div class="my-2 border-t border-border pt-2">
              <p class="px-3 text-xs font-semibold text-muted-foreground uppercase mb-1">Administración</p>
              <a routerLink="/admin" routerLinkActive="bg-primary/10 text-primary"
                class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground mb-1">Panel Admin</a>
            </div>
          }
        </nav>
        <div class="border-t border-border px-6 py-4 flex items-center gap-3">
          <div class="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
            {{ auth.user()?.avatar ?? 'U' }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold truncate">{{ auth.user()?.nombre ?? 'Usuario' }}</p>
            <p class="text-xs text-muted-foreground">Mentor</p>
          </div>
          <button (click)="auth.logout()" class="text-xs text-muted-foreground hover:text-destructive">Salir</button>
        </div>
      </aside>
      <div class="pl-64">
        <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur-sm">
          <div class="relative max-w-md flex-1">
            <input type="text" placeholder="Buscar recursos..." class="h-9 w-full rounded-lg border border-border bg-secondary pl-10 pr-4 text-sm">
          </div>
          <div class="relative" #notifPanel>
            <button
              type="button"
              (click)="toggleNotif()"
              class="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground hover:border-primary/30"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"/>
              </svg>
              @if (comunidad.countNoLeidas() > 0) {
                <span class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-destructive flex items-center justify-center text-[11px] font-bold text-white px-1 shadow-sm">{{ comunidad.countNoLeidas() > 9 ? '9+' : comunidad.countNoLeidas() }}</span>
              }
            </button>
            @if (notifOpen()) {
              <div class="absolute right-0 top-full mt-2 w-96 rounded-xl border border-border bg-card shadow-xl z-[100] overflow-hidden">
                <div class="px-4 py-3 border-b border-border bg-muted/30 flex justify-between items-center">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-sm">Notificaciones</span>
                    @if (comunidad.countNoLeidas() > 0) {
                      <span class="rounded-full bg-primary/15 text-primary px-2 py-0.5 text-xs font-medium">{{ comunidad.countNoLeidas() }} nuevas</span>
                    }
                  </div>
                  @if (comunidad.countNoLeidas() > 0) {
                    <button (click)="comunidad.marcarTodasLeidas()" class="text-xs text-primary hover:underline font-medium">Marcar todas leídas</button>
                  }
                </div>
                <div class="max-h-80 overflow-y-auto">
                  @for (n of comunidad.notificaciones(); track n.id) {
                    <button
                      (click)="verNotif(n)"
                      class="flex gap-3 w-full px-4 py-3 border-b border-border/50 last:border-0 cursor-pointer text-left transition-colors"
                      [ngClass]="!n.leida ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/50'"
                    >
                      <div class="shrink-0 mt-0.5 h-9 w-9 rounded-full flex items-center justify-center text-sm" [ngClass]="iconoNotif(n.tipo)">
                        <svg *ngIf="n.ticketId" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                        <svg *ngIf="!n.ticketId" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium" [class.font-semibold]="!n.leida">{{ n.mensaje }}</p>
                        <p class="text-xs text-muted-foreground mt-0.5 truncate">{{ n.sub }}</p>
                        @if (n.ticketId) {
                          <span class="inline-block mt-1.5 text-xs text-primary font-medium">Ver conversación →</span>
                        }
                      </div>
                      @if (!n.leida) {
                        <span class="shrink-0 w-2 h-2 rounded-full bg-primary mt-2"></span>
                      }
                    </button>
                  }
                  @if (comunidad.notificaciones().length === 0) {
                    <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div class="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
                      </div>
                      <p class="text-sm font-medium text-muted-foreground">No hay notificaciones</p>
                      <p class="text-xs text-muted-foreground mt-0.5">Te avisaremos cuando haya novedades</p>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </header>
        <main class="p-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class MentorLayoutComponent implements OnInit {
  notifOpen = signal(false);
  comunidad = this.comunidadSvc;

  constructor(public auth: AuthService, public tenant: TenantService, private comunidadSvc: ComunidadService, private router: Router) {}

  verNotif(n: { id: number; leida: boolean; ticketId?: number }): void {
    this.comunidad.marcarNotificacionLeida(n.id);
    this.notifOpen.set(false);
    if (n.ticketId) this.router.navigateByUrl('/mensajes');
  }

  iconoNotif(tipo: string): string {
    if (tipo === 'info') return 'bg-primary/10 text-primary';
    if (tipo === 'success') return 'bg-success/10 text-success';
    if (tipo === 'warning') return 'bg-warning/10 text-warning';
    return 'bg-muted text-muted-foreground';
  }

  @ViewChild('notifPanel') notifPanelRef!: ElementRef<HTMLElement>;

  toggleNotif(): void {
    this.notifOpen.update((v) => !v);
  }

  @HostListener('document:click', ['$event'])
  cerrarNotifAlClickExterior(event: MouseEvent): void {
    if (!this.notifOpen()) return;
    const el = this.notifPanelRef?.nativeElement;
    if (el && !el.contains(event.target as Node)) {
      this.notifOpen.set(false);
    }
  }

  ngOnInit(): void {
    if (this.auth.isMentor()) this.tenant.applyBranding();
  }
}

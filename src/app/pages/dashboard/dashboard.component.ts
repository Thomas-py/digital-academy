import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { CardComponent, CardHeaderComponent, CardStatComponent } from '../../shared/ui';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CardComponent, CardHeaderComponent, CardStatComponent],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Panel de Control</h1>
          <p class="text-sm text-muted-foreground mt-1">{{ greeting }}, {{ firstName }} 👋</p>
        </div>
        <a routerLink="/estudiantes/nuevo" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2">
          Nuevo alumno
        </a>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <app-card-stat label="Alumnos activos" [value]="metrics().activos" accent="primary" />
        <app-card-stat label="Nuevos este mes" [value]="metrics().nuevosEsteMes" accent="success" />
        <app-card-stat label="Requieren atención" [value]="metrics().requierenAtencion" accent="destructive" />
        <app-card-stat label="LTV (valor por alumno)" [value]="'$' + (academy.getLTV() | number)" accent="primary" />
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <app-card-stat label="Total ventas" [value]="'$' + (totalVentas() | number)" accent="success" />
        <app-card-stat label="Churn Rate" [value]="academy.getChurnRate() + '%'" accent="destructive" />
        <app-card-stat label="Alto engagement" [value]="topEngagement().length" accent="info" />
      </div>

      <app-card padding="sm">
        <h3 class="font-semibold mb-3">Filtro por fechas (ventas)</h3>
        <div class="flex flex-wrap gap-3 items-end">
          <div><label class="block text-xs font-medium mb-1">Desde</label><input type="date" [ngModel]="fechaDesde()" (ngModelChange)="fechaDesde.set($event)" class="rounded-lg border border-border px-3 py-2"></div>
          <div><label class="block text-xs font-medium mb-1">Hasta</label><input type="date" [ngModel]="fechaHasta()" (ngModelChange)="fechaHasta.set($event)" class="rounded-lg border border-border px-3 py-2"></div>
          <button (click)="clearFilter()" class="rounded-lg border px-4 py-2 text-sm">Limpiar</button>
        </div>
      </app-card>

      <div class="grid gap-6 lg:grid-cols-3">
        <app-card variant="overflow" padding="none" class="lg:col-span-2">
          <app-card-header title="Alertas y novedades">
            <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">2 urgentes</span>
          </app-card-header>
          <div class="divide-y divide-border">
            @for (a of academy.alertas; track a.alumnoId) {
              <a [routerLink]="['/estudiantes', a.alumnoId]" class="flex items-start gap-3 p-4 hover:bg-secondary/50">
                <div class="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  [ngClass]="{'bg-destructive/10': a.tipo==='danger', 'bg-warning/10': a.tipo==='warning', 'bg-success/10': a.tipo==='success', 'bg-primary/10': a.tipo==='info'}"></div>
                <div class="min-w-0">
                  <p class="text-sm" [innerHTML]="a.mensaje"></p>
                  <p class="text-xs text-muted-foreground mt-1">{{ a.tiempo }} · {{ a.accion }}</p>
                </div>
              </a>
            }
          </div>
        </app-card>

        <app-card padding="lg">
          <h3 class="font-semibold mb-2">Engagement Score</h3>
          <p class="text-xs text-muted-foreground mb-4">Alumnos que más consumen contenido</p>
          @if (topEngagement().length === 0) {
            <p class="text-muted-foreground text-sm">Sin datos</p>
          } @else {
            <div class="space-y-2">
              @for (a of topEngagement(); track a.id) {
                <a [routerLink]="['/estudiantes', a.id]" class="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/30">
                  <div class="flex items-center gap-2 min-w-0">
                    <div class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0" [style.background]="a.color+'33'" [style.color]="a.color">{{ a.avatar }}</div>
                    <div class="min-w-0"><p class="text-sm font-medium truncate">{{ a.nombre }}</p><p class="text-xs text-muted-foreground truncate">{{ a.moduloActual }}</p></div>
                  </div>
                  <span class="rounded-full px-2 py-0.5 text-xs font-semibold bg-primary/10 text-primary flex-shrink-0">{{ a.engagementScore ?? 0 }}/100</span>
                </a>
              }
            </div>
          }
        </app-card>
      </div>

      <app-card variant="overflow" padding="none">
        <app-card-header title="Cohorte actual">
          <a routerLink="/estudiantes" class="text-sm text-primary hover:underline">Ver todos →</a>
        </app-card-header>
        <table class="w-full text-left text-sm">
          <thead class="bg-muted/30">
            <tr><th class="px-5 py-3 font-medium text-muted-foreground">Alumno</th><th class="px-5 py-3 font-medium text-muted-foreground">Módulo</th><th class="px-5 py-3 font-medium text-muted-foreground">Progreso</th><th class="px-5 py-3 font-medium text-muted-foreground">Pago</th><th></th></tr>
          </thead>
          <tbody>
            @for (a of academy.alumnos; track a.id) {
              <tr class="border-t border-border hover:bg-secondary/30 cursor-pointer" [routerLink]="['/estudiantes', a.id]">
                <td class="px-5 py-3">
                  <div class="flex items-center gap-3">
                    <div class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold" [style.background]="a.color+'33'" [style.color]="a.color">{{ a.avatar }}</div>
                    <div><p class="font-medium">{{ a.nombre }}</p><p class="text-xs text-muted-foreground">{{ a.email }}</p></div>
                  </div>
                </td>
                <td class="px-5 py-3 text-muted-foreground">{{ a.moduloActual }}</td>
                <td class="px-5 py-3">{{ (a.semanaActual/a.totalSemanas*100) | number:'1.0-0' }}%</td>
                <td class="px-5 py-3"><span class="rounded-full px-3 py-0.5 text-xs font-medium" [ngClass]="a.pagos.estado==='Al día'?'bg-success/10 text-success':'bg-destructive/10 text-destructive'">{{ a.pagos.estado }}</span></td>
                <td class="px-5 py-3"><a [routerLink]="['/estudiantes', a.id]" (click)="$event.stopPropagation()" class="text-sm text-primary">Ver perfil →</a></td>
              </tr>
            }
          </tbody>
        </table>
      </app-card>
    </div>
  `,
})
export class DashboardComponent {
  greeting = new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 18 ? 'Buenas tardes' : 'Buenas noches';
  firstName = this.auth.user()?.nombre?.split(' ')[0] ?? '';
  fechaDesde = signal('');
  fechaHasta = signal('');

  metrics = computed(() => {
    const alumnos = this.academy.alumnos;
    const activos = alumnos.length;
    const nuevosEsteMes = alumnos.filter((a) => a.ingreso.toLowerCase().includes('feb') || a.ingreso.toLowerCase().includes('ene')).length;
    const requierenAtencion = alumnos.filter((a) => a.pagos.estado === 'Atrasado' || !a.onboarding.contratoFirmado).length;
    return { activos, nuevosEsteMes, requierenAtencion };
  });

  totalVentas = computed(() => {
    const d = this.fechaDesde();
    const h = this.fechaHasta();
    return this.academy.getTotalVentas(d ? new Date(d) : undefined, h ? new Date(h + 'T23:59:59') : undefined);
  });

  topEngagement = computed(() => this.academy.getTopEngagement(5));

  constructor(public auth: AuthService, public academy: AcademyDataService) {}

  clearFilter(): void {
    this.fechaDesde.set('');
    this.fechaHasta.set('');
  }
}

import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Alumno } from '../../core/models/academy.models';

type Filter = 'all' | 'pendientes' | 'atencion' | 'aldia';

@Component({
  selector: 'app-crm-alumnos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Vista de Alumnos</h1>
          <p class="text-sm text-muted-foreground">{{ filteredAlumnos().length }} alumno(s) · Cohorte Febrero 2026</p>
        </div>
        <a routerLink="/estudiantes/nuevo" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground inline-flex items-center gap-2">Nuevo alumno</a>
      </div>

      <div class="flex flex-col sm:flex-row gap-3">
        <input type="text" placeholder="Buscar alumno..." [(ngModel)]="search" (ngModelChange)="searchChanged()"
          class="flex-1 max-w-md rounded-lg border border-border px-4 py-2">
        <div class="flex flex-wrap gap-2">
          <button (click)="setFilter('all')" [class.bg-primary]="filter()==='all'" [class.text-primary-foreground]="filter()==='all'"
            class="rounded-lg px-4 py-1.5 text-sm border border-border">Todos</button>
          <button (click)="setFilter('pendientes')" [class.bg-warning]="filter()==='pendientes'" [class.text-warning-foreground]="filter()==='pendientes'"
            class="rounded-lg px-4 py-1.5 text-sm border border-border">Pendientes</button>
          <button (click)="setFilter('atencion')" [class.bg-destructive]="filter()==='atencion'" [class.text-destructive-foreground]="filter()==='atencion'"
            class="rounded-lg px-4 py-1.5 text-sm border border-border">Requieren atención</button>
          <button (click)="setFilter('aldia')" [class.bg-primary]="filter()==='aldia'" [class.text-primary-foreground]="filter()==='aldia'"
            class="rounded-lg px-4 py-1.5 text-sm border border-border">Al día</button>
        </div>
      </div>

      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <table class="w-full text-left text-sm">
          <thead class="bg-muted/30"><tr><th class="px-5 py-3">Alumno</th><th class="px-5 py-3">Módulo</th><th class="px-5 py-3">Progreso</th><th class="px-5 py-3">Pago</th><th class="px-5 py-3">Onboarding</th><th class="px-5 py-3 text-right">Acciones</th></tr></thead>
          <tbody>
            @for (a of filteredAlumnos(); track a.id) {
              <tr class="border-t border-border hover:bg-secondary/30 cursor-pointer" [routerLink]="['/estudiantes', a.id]">
                <td class="px-5 py-4"><div class="flex items-center gap-3"><div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold" [style.background]="a.color+'33'" [style.color]="a.color">{{ a.avatar }}</div><div><p class="font-semibold">{{ a.nombre }}</p><p class="text-xs text-muted-foreground">{{ a.email }}</p></div></div></td>
                <td class="px-5 py-4">{{ a.moduloActual }}</td>
                <td class="px-5 py-4">{{ (a.semanaActual/a.totalSemanas*100) | number:'1.0-0' }}%</td>
                <td class="px-5 py-4"><span [ngClass]="a.pagos.estado==='Al día'?'text-success':'text-destructive'" class="font-medium">{{ a.pagos.estado }}</span></td>
                <td class="px-5 py-4"><span class="flex gap-1">@for (ok of getOnboardingDots(a); track $index) {<span class="h-2.5 w-2.5 rounded-full" [ngClass]="ok?'bg-success':'bg-destructive'"></span>}</span></td>
                <td class="px-5 py-4 text-right"><a [routerLink]="['/estudiantes', a.id]" (click)="$event.stopPropagation()" class="text-primary hover:underline">Ver perfil →</a></td>
              </tr>
            }
            @empty {
              <tr><td colspan="6" class="px-5 py-16 text-center text-muted-foreground">Sin resultados</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class CrmAlumnosComponent {
  search = '';
  filter = signal<Filter>('all');
  private searchSignal = signal('');

  filteredAlumnos = computed(() => {
    let list = this.academy.alumnos;
    const q = this.searchSignal().toLowerCase();
    if (q) list = list.filter((a) => a.nombre.toLowerCase().includes(q) || a.email.toLowerCase().includes(q));
    const f = this.filter();
    if (f === 'pendientes') list = list.filter((a) => !a.onboarding.contratoFirmado || !a.onboarding.llamadaAgendada);
    else if (f === 'atencion') list = list.filter((a) => a.pagos.estado === 'Atrasado' || !a.onboarding.contratoFirmado);
    else if (f === 'aldia') list = list.filter((a) => a.pagos.estado === 'Al día' && this.academy.getOnboardingPct(a) >= 75);
    return list;
  });

  constructor(public academy: AcademyDataService) {}

  getOnboardingDots(a: Alumno): boolean[] {
    return [a.onboarding.usuarioCreado, a.onboarding.contratoFirmado, a.onboarding.llamadaAgendada, a.onboarding.materialInicial];
  }

  searchChanged(): void { this.searchSignal.set(this.search); }
  setFilter(f: Filter): void { this.filter.set(f); }
}

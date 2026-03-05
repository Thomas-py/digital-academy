import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Alumno } from '../../core/models/academy.models';

@Component({
  selector: 'app-centro-control',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Centro de Control</h1>
        <p class="text-sm text-muted-foreground mt-1">Progreso de cada alumno, etapas y tareas completadas</p>
      </div>

      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-muted/30">
            <tr>
              <th class="px-5 py-3 text-left">Alumno</th>
              <th class="px-5 py-3 text-left">Etapa / Módulo</th>
              <th class="px-5 py-3 text-left">Progreso</th>
              <th class="px-5 py-3 text-left">Tareas completadas</th>
              <th class="px-5 py-3 text-left">Entregables</th>
              <th class="px-5 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody>
            @for (a of academy.alumnos; track a.id) {
              <tr class="border-t border-border hover:bg-secondary/30" [routerLink]="['/estudiantes', a.id]">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold" [style.background]="a.color+'33'" [style.color]="a.color">{{ a.avatar }}</div>
                    <div><p class="font-medium">{{ a.nombre }}</p><p class="text-xs text-muted-foreground">{{ a.programa }}</p></div>
                  </div>
                </td>
                <td class="px-5 py-4">{{ a.moduloActual }}</td>
                <td class="px-5 py-4">
                  <div class="flex items-center gap-2">
                    <div class="w-24 h-2 rounded-full bg-muted overflow-hidden"><div class="h-full rounded-full bg-primary" [style.width.%]="pct(a)"></div></div>
                    <span class="text-xs">{{ pct(a) }}%</span>
                  </div>
                </td>
                <td class="px-5 py-4">{{ tareasCompletadas(a) }}/{{ a.proximosPasos.length + tareasCompletadas(a) }}</td>
                <td class="px-5 py-4"><span class="text-xs" [ngClass]="entregablesPendientes(a)>0?'text-warning':'text-success'">{{ entregablesPendientes(a) }} pendientes · {{ revisadosCount(a) }} revisados</span></td>
                <td class="px-5 py-4 text-right"><a [routerLink]="['/estudiantes', a.id]" (click)="$event.stopPropagation()" class="text-primary hover:underline">Ver perfil →</a></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class CentroControlComponent {
  constructor(public academy: AcademyDataService) {}

  pct(a: Alumno): number {
    return Math.round((a.semanaActual / a.totalSemanas) * 100);
  }

  tareasCompletadas(a: Alumno): number {
    return a.proximosPasos.filter((p) => p.completado).length;
  }

  entregablesPendientes(a: Alumno): number {
    return a.tareas.filter((t) => !t.revisado).length;
  }

  revisadosCount(a: Alumno): number {
    return a.tareas.filter((t) => t.revisado).length;
  }
}

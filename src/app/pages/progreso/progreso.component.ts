import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcademyDataService } from '../../core/services/academy-data.service';

interface Modulo {
  sem: number;
  nombre: string;
  icono: string;
  descripcion: string;
}

interface ModuloForm {
  nombre: string;
  icono: string;
  descripcion: string;
}

const MODULOS_INICIALES: Modulo[] = [
  { sem: 1, nombre: 'Bienvenida',          icono: '👋', descripcion: 'Introducción al programa y onboarding' },
  { sem: 2, nombre: 'Nicho',               icono: '🎯', descripcion: 'Definición de nicho y avatar de cliente' },
  { sem: 3, nombre: 'Propuesta de Valor',  icono: '💎', descripcion: 'Crear tu propuesta única' },
  { sem: 4, nombre: 'Oferta Irresistible', icono: '🚀', descripcion: 'Diseño de tu oferta' },
  { sem: 5, nombre: 'Lanzamiento',         icono: '📣', descripcion: 'Estrategia de lanzamiento' },
  { sem: 6, nombre: 'Ventas',              icono: '🤝', descripcion: 'Conversión y cierre' },
  { sem: 7, nombre: 'Sistemas',            icono: '⚙️', descripcion: 'Automatización y procesos' },
  { sem: 8, nombre: 'Escala',              icono: '🏆', descripcion: 'Escalar el negocio' },
];

@Component({
  selector: 'app-progreso',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Hoja de Ruta</h1>
          <p class="text-sm text-muted-foreground mt-1">
            Definí la secuencia de semanas que recorren tus alumnos.
          </p>
        </div>
        <button (click)="abrirNuevo()"
          class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          + Nueva semana
        </button>
      </div>

      <!-- Formulario nuevo / editar -->
      @if (formVisible()) {
        <div class="rounded-xl border border-border bg-card p-5 space-y-4">
          <h3 class="font-semibold">{{ editandoSem() ? 'Editar semana ' + editandoSem() : 'Nueva semana' }}</h3>
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="sm:col-span-1">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Ícono (emoji)</label>
              <input type="text" [(ngModel)]="form().icono" maxlength="4" placeholder="🎯"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-center text-xl" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Nombre *</label>
              <input type="text" [(ngModel)]="form().nombre" placeholder="Ej: Monetización"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <div class="sm:col-span-3">
              <label class="block text-xs font-medium text-muted-foreground mb-1">Descripción</label>
              <input type="text" [(ngModel)]="form().descripcion" placeholder="Breve descripción del módulo..."
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            </div>
          </div>
          @if (errorForm()) {
            <p class="text-xs text-destructive">{{ errorForm() }}</p>
          }
          <div class="flex justify-end gap-2">
            <button (click)="cancelar()" class="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary">
              Cancelar
            </button>
            <button (click)="guardar()"
              class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {{ editandoSem() ? 'Guardar cambios' : 'Agregar semana' }}
            </button>
          </div>
        </div>
      }

      <!-- Lista de módulos -->
      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <div class="px-5 py-4 border-b border-border flex items-center justify-between">
          <p class="font-semibold">Estructura del programa</p>
          <span class="text-xs text-muted-foreground">{{ modulos().length }} semanas</span>
        </div>
        <div class="divide-y divide-border">
          @for (m of modulos(); track m.sem) {
            <div class="flex items-center gap-4 px-5 py-4 hover:bg-secondary/20 transition-colors">

              <!-- Controles de orden -->
              <div class="flex flex-col gap-0.5 shrink-0">
                <button (click)="moverArriba(m.sem)"
                  [disabled]="m.sem === modulos()[0].sem"
                  class="rounded p-0.5 text-muted-foreground hover:bg-secondary disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-xs leading-none">
                  ▲
                </button>
                <button (click)="moverAbajo(m.sem)"
                  [disabled]="m.sem === modulos()[modulos().length - 1].sem"
                  class="rounded p-0.5 text-muted-foreground hover:bg-secondary disabled:opacity-20 disabled:cursor-not-allowed transition-colors text-xs leading-none">
                  ▼
                </button>
              </div>

              <!-- Número de semana -->
              <div class="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                {{ m.sem }}
              </div>

              <!-- Ícono + info -->
              <span class="text-2xl shrink-0">{{ m.icono }}</span>
              <div class="flex-1 min-w-0">
                <p class="font-semibold">{{ m.nombre }}</p>
                <p class="text-sm text-muted-foreground">{{ m.descripcion }}</p>
              </div>

              <!-- Alumnos en este módulo -->
              <div class="shrink-0 text-center hidden sm:block">
                <p class="text-base font-bold">{{ alumnosEnModulo(m.sem) }}</p>
                <p class="text-[10px] text-muted-foreground">alumno(s)</p>
              </div>

              <!-- Acciones -->
              <div class="flex items-center gap-2 shrink-0">
                <button (click)="abrirEditar(m)"
                  class="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-secondary transition-colors">
                  Editar
                </button>
                <button (click)="confirmarEliminar(m)"
                  class="rounded-lg border border-destructive/30 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors">
                  ✕
                </button>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Vista por alumno -->
      <div class="rounded-xl border border-border bg-card p-6">
        <h3 class="font-semibold mb-1">Distribución de alumnos</h3>
        <p class="text-sm text-muted-foreground mb-4">Semana actual por alumno en el programa</p>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-border">
                <th class="text-left py-2 pr-4 font-medium">Alumno</th>
                @for (m of modulos(); track m.sem) {
                  <th class="text-center py-2 px-2 w-10 font-medium text-muted-foreground">
                    <span class="text-base" [title]="m.nombre">{{ m.icono }}</span>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (a of academy.alumnos; track a.id) {
                <tr class="border-b border-border/50 hover:bg-secondary/20">
                  <td class="py-2 pr-4">
                    <div class="flex items-center gap-2">
                      <div class="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold"
                        [style.background]="a.color + '33'" [style.color]="a.color">
                        {{ a.avatar }}
                      </div>
                      <span class="truncate max-w-[120px]">{{ a.nombre }}</span>
                    </div>
                  </td>
                  @for (m of modulos(); track m.sem) {
                    <td class="text-center py-2 px-2">
                      <span class="inline-flex items-center justify-center w-6 h-6 rounded text-xs font-medium"
                        [ngClass]="celdaClass(m.sem, a)">
                        {{ celdaSimbolo(m.sem, a) }}
                      </span>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
          <span class="flex items-center gap-1.5"><span class="inline-block w-4 h-4 rounded bg-primary"></span> Semana actual</span>
          <span class="flex items-center gap-1.5"><span class="inline-block w-4 h-4 rounded bg-success/20"></span> Completada</span>
          <span class="flex items-center gap-1.5"><span class="inline-block w-4 h-4 rounded bg-muted"></span> Pendiente</span>
        </div>
      </div>

    </div>

    <!-- Modal confirmar eliminación -->
    @if (moduloAEliminar()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar semana?</h3>
          <p class="text-sm text-muted-foreground mb-1">
            Se eliminará <strong>Semana {{ moduloAEliminar()!.sem }}: {{ moduloAEliminar()!.nombre }}</strong>.
          </p>
          <p class="text-xs text-destructive mb-4">Los números de semana de los módulos siguientes se actualizarán automáticamente.</p>
          <div class="flex gap-2 justify-end">
            <button (click)="moduloAEliminar.set(null)" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">
              Cancelar
            </button>
            <button (click)="eliminar()"
              class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProgresoComponent {
  modulos = signal<Modulo[]>(MODULOS_INICIALES);

  // ─── Form ─────────────────────────────────────────────────────────────────
  formVisible = signal(false);
  editandoSem = signal<number | null>(null);
  errorForm = signal('');
  form = signal<ModuloForm>({ nombre: '', icono: '📌', descripcion: '' });

  moduloAEliminar = signal<Modulo | null>(null);

  constructor(public academy: AcademyDataService) {}

  abrirNuevo(): void {
    this.editandoSem.set(null);
    this.errorForm.set('');
    this.form.set({ nombre: '', icono: '📌', descripcion: '' });
    this.formVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  abrirEditar(m: Modulo): void {
    this.editandoSem.set(m.sem);
    this.errorForm.set('');
    this.form.set({ nombre: m.nombre, icono: m.icono, descripcion: m.descripcion });
    this.formVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.formVisible.set(false);
    this.editandoSem.set(null);
  }

  guardar(): void {
    const f = this.form();
    if (!f.nombre.trim()) { this.errorForm.set('El nombre es obligatorio.'); return; }
    if (!f.icono.trim()) { this.errorForm.set('El ícono es obligatorio.'); return; }
    this.errorForm.set('');

    const sem = this.editandoSem();
    if (sem !== null) {
      // Editar existente
      this.modulos.update((list) =>
        list.map((m) => m.sem === sem
          ? { ...m, nombre: f.nombre.trim(), icono: f.icono.trim(), descripcion: f.descripcion.trim() }
          : m
        )
      );
    } else {
      // Agregar nuevo al final
      const maxSem = Math.max(0, ...this.modulos().map((m) => m.sem));
      this.modulos.update((list) => [
        ...list,
        { sem: maxSem + 1, nombre: f.nombre.trim(), icono: f.icono.trim(), descripcion: f.descripcion.trim() },
      ]);
    }
    this.cancelar();
  }

  confirmarEliminar(m: Modulo): void {
    this.moduloAEliminar.set(m);
  }

  eliminar(): void {
    const m = this.moduloAEliminar();
    if (!m) return;
    // Eliminar y renumerar los siguientes
    this.modulos.update((list) => {
      const filtered = list.filter((x) => x.sem !== m.sem);
      return filtered.map((x, i) => ({ ...x, sem: i + 1 }));
    });
    this.moduloAEliminar.set(null);
  }

  moverArriba(sem: number): void {
    this.modulos.update((list) => {
      const idx = list.findIndex((m) => m.sem === sem);
      if (idx <= 0) return list;
      const next = list.map((m) => ({ ...m }));
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next.map((m, i) => ({ ...m, sem: i + 1 }));
    });
  }

  moverAbajo(sem: number): void {
    this.modulos.update((list) => {
      const idx = list.findIndex((m) => m.sem === sem);
      if (idx < 0 || idx >= list.length - 1) return list;
      const next = list.map((m) => ({ ...m }));
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next.map((m, i) => ({ ...m, sem: i + 1 }));
    });
  }

  // ─── Tabla ────────────────────────────────────────────────────────────────
  celdaClass(sem: number, a: { semanaActual: number }): string {
    if (sem === a.semanaActual) return 'bg-primary text-primary-foreground';
    if (sem < a.semanaActual) return 'bg-success/20 text-success';
    return 'bg-muted text-muted-foreground';
  }

  celdaSimbolo(sem: number, a: { semanaActual: number }): string {
    if (sem === a.semanaActual) return '●';
    if (sem < a.semanaActual) return '✓';
    return '';
  }

  alumnosEnModulo(sem: number): number {
    return this.academy.alumnos.filter((a) => a.semanaActual === sem).length;
  }
}

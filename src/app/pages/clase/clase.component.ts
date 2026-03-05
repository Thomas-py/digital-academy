import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContenidoService } from '../../core/services/contenido.service';
import type { SemanaPrograma, Leccion } from '../../core/models/academy.models';
import { CardComponent, CardHeaderComponent } from '../../shared/ui';

type TipoLeccion = Leccion['tipo'];

interface LeccionForm {
  titulo: string;
  tipo: TipoLeccion;
  url: string;
  duracion: string;
  descripcion: string;
  semanaNumero: number;
  publicado: boolean;
}

interface SemanaForm {
  titulo: string;
  descripcion: string;
  publicado: boolean;
}

const TIPO_ICONOS: Record<TipoLeccion, string> = {
  video: '📹',
  ejercicio: '📝',
  documento: '📄',
};

@Component({
  selector: 'app-clase',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CardComponent, CardHeaderComponent],
  template: `
    <div class="space-y-6">

      <!-- Encabezado -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Gestión de Contenido</h1>
          <p class="text-sm text-muted-foreground mt-1">
            Organizá tus clases por semanas. Los alumnos las ven en orden y se van desbloqueando.
          </p>
        </div>
        <div class="flex gap-2">
          <button (click)="abrirFormSemana()" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">
            + Nueva semana
          </button>
          <button (click)="abrirFormLeccion()" class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            + Nueva clase
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <app-card padding="sm">
          <p class="text-2xl font-bold">{{ contenido.semanas().length }}</p>
          <p class="text-xs text-muted-foreground">Semanas totales</p>
        </app-card>
        <app-card padding="sm">
          <p class="text-2xl font-bold">{{ contenido.lecciones().length }}</p>
          <p class="text-xs text-muted-foreground">Clases totales</p>
        </app-card>
        <app-card padding="sm">
          <p class="text-2xl font-bold text-success">{{ publicadas() }}</p>
          <p class="text-xs text-muted-foreground">Publicadas</p>
        </app-card>
        <app-card padding="sm">
          <p class="text-2xl font-bold text-muted-foreground">{{ borradores() }}</p>
          <p class="text-xs text-muted-foreground">Borradores</p>
        </app-card>
      </div>

      <!-- Formulario Semana -->
      @if (formSemanaVisible()) {
        <app-card padding="lg">
          <h3 class="font-semibold mb-4">{{ editandoSemana() ? 'Editar semana' : 'Nueva semana' }}</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium mb-1">Título *</label>
              <input type="text" [(ngModel)]="formSemana().titulo" placeholder="Semana 9: Monetización"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium mb-1">Descripción</label>
              <input type="text" [(ngModel)]="formSemana().descripcion" placeholder="Breve descripción del módulo..."
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <div class="flex items-center gap-2">
              <input type="checkbox" [(ngModel)]="formSemana().publicado" id="semPub" class="rounded border-border" />
              <label for="semPub" class="text-sm">Publicada (visible para alumnos)</label>
            </div>
          </div>
          @if (errorSemana()) { <p class="mt-2 text-sm text-destructive">{{ errorSemana() }}</p> }
          <div class="flex gap-2 mt-4 justify-end">
            <button (click)="cancelarSemana()" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">Cancelar</button>
            <button (click)="guardarSemana()" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {{ editandoSemana() ? 'Guardar cambios' : 'Crear semana' }}
            </button>
          </div>
        </app-card>
      }

      <!-- Formulario Lección -->
      @if (formLeccionVisible()) {
        <app-card padding="lg">
          <h3 class="font-semibold mb-4">{{ editandoLeccion() ? 'Editar clase' : 'Nueva clase' }}</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium mb-1">Título *</label>
              <input type="text" [(ngModel)]="formLeccion().titulo" placeholder="Ej: Introducción al módulo"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Semana *</label>
              <select [(ngModel)]="formLeccion().semanaNumero" class="w-full rounded-lg border border-border px-3 py-2 text-sm bg-card">
                @for (s of contenido.semanas(); track s.id) {
                  <option [value]="s.numero">{{ s.titulo }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tipo *</label>
              <select [(ngModel)]="formLeccion().tipo" class="w-full rounded-lg border border-border px-3 py-2 text-sm bg-card">
                <option value="video">📹 Video</option>
                <option value="ejercicio">📝 Ejercicio</option>
                <option value="documento">📄 Documento</option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium mb-1">URL *</label>
              <input type="url" [(ngModel)]="formLeccion().url" placeholder="https://youtube.com/watch?v=..."
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
              <p class="text-xs text-muted-foreground mt-1">YouTube, Vimeo, Google Drive u otro link externo</p>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Duración</label>
              <input type="text" [(ngModel)]="formLeccion().duracion" placeholder="25 min"
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Descripción</label>
              <input type="text" [(ngModel)]="formLeccion().descripcion" placeholder="Breve descripción..."
                class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <div class="flex items-center gap-2">
              <input type="checkbox" [(ngModel)]="formLeccion().publicado" id="lecPub" class="rounded border-border" />
              <label for="lecPub" class="text-sm">Publicada (visible para alumnos)</label>
            </div>
          </div>
          @if (errorLeccion()) { <p class="mt-2 text-sm text-destructive">{{ errorLeccion() }}</p> }
          <div class="flex gap-2 mt-4 justify-end">
            <button (click)="cancelarLeccion()" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">Cancelar</button>
            <button (click)="guardarLeccion()" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {{ editandoLeccion() ? 'Guardar cambios' : 'Crear clase' }}
            </button>
          </div>

          <!-- Recursos adjuntos — solo al editar una clase existente -->
          @if (editandoLeccion()) {
            <div class="mt-6 pt-6 border-t border-border space-y-4">
              <h4 class="text-sm font-semibold">Recursos adjuntos a esta clase</h4>

              @if (recursosDeEdicion().length > 0) {
                <div class="space-y-2">
                  @for (r of recursosDeEdicion(); track r.id) {
                    <div class="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
                      <span class="text-base shrink-0">{{ tipoRecursoIcono(r.tipo) }}</span>
                      <span class="flex-1 font-medium truncate">{{ r.nombre }}</span>
                      <a [href]="r.url" target="_blank" class="text-xs text-primary hover:underline shrink-0">Ver</a>
                      <span class="text-xs text-muted-foreground uppercase shrink-0">{{ r.tipo }}</span>
                      <button (click)="eliminarRecurso(r.id)"
                        class="text-destructive hover:bg-destructive/10 rounded px-1.5 py-0.5 text-xs shrink-0">✕</button>
                    </div>
                  }
                </div>
              } @else {
                <p class="text-xs text-muted-foreground">No hay recursos adjuntos aún.</p>
              }

              <!-- Form agregar recurso -->
              <div class="grid gap-3 sm:grid-cols-3 rounded-lg border border-border p-3 bg-secondary/20">
                <div>
                  <label class="block text-xs font-medium mb-1">Nombre</label>
                  <input type="text" [(ngModel)]="formRecurso().nombre"
                    placeholder="Slides del módulo"
                    class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">URL</label>
                  <input type="url" [(ngModel)]="formRecurso().url"
                    placeholder="https://..."
                    class="w-full rounded-lg border border-border px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Tipo</label>
                  <select [(ngModel)]="formRecurso().tipo"
                    class="w-full rounded-lg border border-border px-3 py-2 text-sm bg-card">
                    <option value="pdf">📋 PDF</option>
                    <option value="link">🔗 Link</option>
                    <option value="video">📹 Video</option>
                    <option value="documento">📄 Documento</option>
                  </select>
                </div>
                @if (errorRecurso()) {
                  <p class="sm:col-span-3 text-xs text-destructive">{{ errorRecurso() }}</p>
                }
                <div class="sm:col-span-3 flex justify-end">
                  <button (click)="agregarRecurso()"
                    class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    + Agregar recurso
                  </button>
                </div>
              </div>
            </div>
          }
        </app-card>
      }

      <!-- Semanas y lecciones agrupadas -->
      @for (semana of semanasSorted(); track semana.id) {
        <app-card variant="overflow" padding="none">
          <!-- Header semana -->
          <div class="flex items-center justify-between p-4 border-b border-border">
            <div class="flex items-center gap-3">
              <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary text-sm font-bold">
                {{ semana.numero }}
              </span>
              <div>
                <p class="font-semibold">{{ semana.titulo }}</p>
                @if (semana.descripcion) {
                  <p class="text-xs text-muted-foreground">{{ semana.descripcion }}</p>
                }
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="rounded-full px-2 py-0.5 text-xs font-medium"
                [class]="semana.publicado ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'">
                {{ semana.publicado ? 'Publicada' : 'Borrador' }}
              </span>
              <button (click)="abrirFormLeccionEnSemana(semana.numero)"
                class="rounded-lg border px-2 py-1 text-xs hover:bg-secondary">+ Clase</button>
              <button (click)="editarSemana(semana)" class="rounded-lg border px-2 py-1 text-xs hover:bg-secondary">Editar</button>
              <button (click)="confirmarEliminarSemana(semana)"
                class="rounded-lg border border-destructive/30 px-2 py-1 text-xs text-destructive hover:bg-destructive/10">✕</button>
            </div>
          </div>

          <!-- Lecciones de esta semana -->
          @for (leccion of leccionesDeSemana(semana.numero); track leccion.id) {
            <div class="flex items-center gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-secondary/30">
              <span class="text-lg shrink-0">{{ tipoIcono(leccion.tipo) }}</span>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate">{{ leccion.titulo }}</p>
                <div class="flex items-center gap-2 mt-0.5">
                  @if (leccion.duracion) {
                    <span class="text-xs text-muted-foreground">{{ leccion.duracion }}</span>
                  }
                  <span class="rounded-full px-2 py-0.5 text-xs"
                    [class]="leccion.publicado ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'">
                    {{ leccion.publicado ? 'Publicada' : 'Borrador' }}
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <a [routerLink]="['/clase', leccion.id]"
                  class="rounded-lg border px-2 py-1 text-xs text-primary hover:bg-primary/5">Ver →</a>
                <button (click)="editarLeccion(leccion)"
                  class="rounded-lg border px-2 py-1 text-xs hover:bg-secondary">Editar</button>
                <button (click)="confirmarEliminarLeccion(leccion)"
                  class="rounded-lg border border-destructive/30 px-2 py-1 text-xs text-destructive hover:bg-destructive/10">✕</button>
              </div>
            </div>
          }

          @if (leccionesDeSemana(semana.numero).length === 0) {
            <div class="px-4 py-6 text-center text-sm text-muted-foreground">
              Sin clases aún.
              <button (click)="abrirFormLeccionEnSemana(semana.numero)" class="text-primary hover:underline ml-1">Agregar la primera →</button>
            </div>
          }
        </app-card>
      }

      @if (contenido.semanas().length === 0) {
        <app-card padding="lg">
          <div class="text-center py-8 text-muted-foreground">
            <p class="text-4xl mb-3">📚</p>
            <p class="font-medium">No hay semanas creadas aún</p>
            <p class="text-sm mt-1">Creá la primera semana para empezar a agregar clases.</p>
          </div>
        </app-card>
      }

    </div>

    <!-- Modal eliminar semana -->
    @if (semanaAEliminar()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar semana?</h3>
          <p class="text-sm text-muted-foreground mb-1">
            "<strong>{{ semanaAEliminar()!.titulo }}</strong>" será eliminada junto con todas sus clases.
          </p>
          <p class="text-xs text-destructive mb-4">Esta acción no se puede deshacer.</p>
          <div class="flex gap-2 justify-end">
            <button (click)="semanaAEliminar.set(null)" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">Cancelar</button>
            <button (click)="eliminarSemana()" class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90">Eliminar</button>
          </div>
        </div>
      </div>
    }

    <!-- Modal eliminar lección -->
    @if (leccionAEliminar()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar clase?</h3>
          <p class="text-sm text-muted-foreground mb-4">
            "<strong>{{ leccionAEliminar()!.titulo }}</strong>" será eliminada permanentemente.
          </p>
          <div class="flex gap-2 justify-end">
            <button (click)="leccionAEliminar.set(null)" class="rounded-lg border px-4 py-2 text-sm hover:bg-secondary">Cancelar</button>
            <button (click)="eliminarLeccion()" class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90">Eliminar</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ClaseComponent {
  constructor(public contenido: ContenidoService) {}

  // ─── Computed ────────────────────────────────────────────────────────────
  semanasSorted = computed(() =>
    [...this.contenido.semanas()].sort((a, b) => a.orden - b.orden)
  );
  publicadas = computed(() => this.contenido.lecciones().filter((l) => l.publicado).length);
  borradores = computed(() => this.contenido.lecciones().filter((l) => !l.publicado).length);

  leccionesDeSemana(semanaNumero: number): Leccion[] {
    return [...this.contenido.lecciones()]
      .filter((l) => l.semanaNumero === semanaNumero)
      .sort((a, b) => a.orden - b.orden);
  }

  tipoIcono(tipo: TipoLeccion): string { return TIPO_ICONOS[tipo] ?? '📌'; }

  // ─── Form Semana ──────────────────────────────────────────────────────────
  formSemanaVisible = signal(false);
  editandoSemana = signal<SemanaPrograma | null>(null);
  errorSemana = signal('');
  formSemana = signal<SemanaForm>({ titulo: '', descripcion: '', publicado: true });

  abrirFormSemana(): void {
    this.editandoSemana.set(null);
    this.errorSemana.set('');
    this.formSemana.set({ titulo: '', descripcion: '', publicado: true });
    this.formSemanaVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editarSemana(s: SemanaPrograma): void {
    this.editandoSemana.set(s);
    this.errorSemana.set('');
    this.formSemana.set({ titulo: s.titulo, descripcion: s.descripcion ?? '', publicado: s.publicado });
    this.formSemanaVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarSemana(): void {
    this.formSemanaVisible.set(false);
    this.editandoSemana.set(null);
  }

  guardarSemana(): void {
    const f = this.formSemana();
    if (!f.titulo.trim()) { this.errorSemana.set('El título es obligatorio.'); return; }
    const editing = this.editandoSemana();
    if (editing) {
      this.contenido.updateSemana(editing.id, { titulo: f.titulo.trim(), descripcion: f.descripcion.trim() || undefined, publicado: f.publicado });
    } else {
      const numero = Math.max(0, ...this.contenido.semanas().map((s) => s.numero)) + 1;
      this.contenido.addSemana({ numero, titulo: f.titulo.trim(), descripcion: f.descripcion.trim() || undefined, publicado: f.publicado });
    }
    this.cancelarSemana();
  }

  semanaAEliminar = signal<SemanaPrograma | null>(null);
  confirmarEliminarSemana(s: SemanaPrograma): void { this.semanaAEliminar.set(s); }
  eliminarSemana(): void {
    const s = this.semanaAEliminar();
    if (s) {
      this.contenido.lecciones.update((list) => list.filter((l) => l.semanaNumero !== s.numero));
      this.contenido.removeSemana(s.id);
    }
    this.semanaAEliminar.set(null);
  }

  // ─── Form Lección ─────────────────────────────────────────────────────────
  formLeccionVisible = signal(false);
  editandoLeccion = signal<Leccion | null>(null);
  errorLeccion = signal('');
  formLeccion = signal<LeccionForm>({
    titulo: '', tipo: 'video', url: '', duracion: '', descripcion: '',
    semanaNumero: 1, publicado: true,
  });

  abrirFormLeccion(): void {
    const primeraSemana = this.semanasSorted()[0];
    this.editandoLeccion.set(null);
    this.errorLeccion.set('');
    this.formLeccion.set({ titulo: '', tipo: 'video', url: '', duracion: '', descripcion: '', semanaNumero: primeraSemana?.numero ?? 1, publicado: true });
    this.formLeccionVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  abrirFormLeccionEnSemana(semanaNumero: number): void {
    this.editandoLeccion.set(null);
    this.errorLeccion.set('');
    this.formLeccion.set({ titulo: '', tipo: 'video', url: '', duracion: '', descripcion: '', semanaNumero, publicado: true });
    this.formLeccionVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editarLeccion(l: Leccion): void {
    this.editandoLeccion.set(l);
    this.errorLeccion.set('');
    this.formLeccion.set({ titulo: l.titulo, tipo: l.tipo, url: l.url, duracion: l.duracion ?? '', descripcion: l.descripcion ?? '', semanaNumero: l.semanaNumero, publicado: l.publicado });
    this.formLeccionVisible.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarLeccion(): void {
    this.formLeccionVisible.set(false);
    this.editandoLeccion.set(null);
  }

  guardarLeccion(): void {
    const f = this.formLeccion();
    if (!f.titulo.trim()) { this.errorLeccion.set('El título es obligatorio.'); return; }
    if (!f.url.trim()) { this.errorLeccion.set('La URL es obligatoria.'); return; }
    const editing = this.editandoLeccion();
    if (editing) {
      this.contenido.updateLeccion(editing.id, { titulo: f.titulo.trim(), tipo: f.tipo, url: f.url.trim(), duracion: f.duracion.trim() || undefined, descripcion: f.descripcion.trim() || undefined, semanaNumero: f.semanaNumero, publicado: f.publicado });
    } else {
      this.contenido.addLeccion({ titulo: f.titulo.trim(), tipo: f.tipo, url: f.url.trim(), duracion: f.duracion.trim() || undefined, descripcion: f.descripcion.trim() || undefined, semanaNumero: f.semanaNumero, publicado: f.publicado });
    }
    this.cancelarLeccion();
  }

  leccionAEliminar = signal<Leccion | null>(null);
  confirmarEliminarLeccion(l: Leccion): void { this.leccionAEliminar.set(l); }
  eliminarLeccion(): void {
    const l = this.leccionAEliminar();
    if (l) this.contenido.removeLeccion(l.id);
    this.leccionAEliminar.set(null);
  }

  // ─── Recursos de lección ──────────────────────────────────────────────────
  formRecurso = signal<{ nombre: string; url: string; tipo: 'pdf' | 'link' | 'video' | 'documento' }>({
    nombre: '', url: '', tipo: 'link',
  });
  errorRecurso = signal('');

  recursosDeEdicion = computed(() => {
    const lec = this.editandoLeccion();
    return lec ? this.contenido.getRecursosDeLeccion(lec.id) : [];
  });

  agregarRecurso(): void {
    const lec = this.editandoLeccion();
    if (!lec) return;
    const f = this.formRecurso();
    if (!f.nombre.trim()) { this.errorRecurso.set('El nombre es obligatorio.'); return; }
    if (!f.url.trim()) { this.errorRecurso.set('La URL es obligatoria.'); return; }
    this.contenido.addRecurso(lec.id, { nombre: f.nombre.trim(), url: f.url.trim(), tipo: f.tipo });
    this.formRecurso.set({ nombre: '', url: '', tipo: 'link' });
    this.errorRecurso.set('');
  }

  eliminarRecurso(id: number): void {
    this.contenido.removeRecurso(id);
  }

  tipoRecursoIcono(tipo: string): string {
    return ({ pdf: '📋', link: '🔗', video: '📹', documento: '📄' } as Record<string, string>)[tipo] ?? '📎';
  }
}

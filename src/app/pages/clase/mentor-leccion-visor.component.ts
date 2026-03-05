import { Component, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ContenidoService } from '../../core/services/contenido.service';
import { AuthService } from '../../core/services/auth.service';
import type { Leccion } from '../../core/models/academy.models';

@Component({
  selector: 'app-mentor-leccion-visor',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (leccion(); as lec) {
      <div class="flex gap-6 w-full items-start">

        <!-- ── COLUMNA PRINCIPAL ────────────────────────────────────────── -->
        <div class="flex-1 min-w-0 space-y-5">

          <!-- Breadcrumb -->
          <nav class="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
            <a routerLink="/clase" class="hover:text-foreground">Gestión de contenido</a>
            <span>/</span>
            @if (semana()) { <span>{{ semana()!.titulo }}</span> <span>/</span> }
            <span class="text-foreground font-medium truncate">{{ lec.titulo }}</span>
          </nav>

          <!-- PLAYER -->
          @if (lec.tipo === 'video' && embedUrl()) {
            <div class="rounded-xl overflow-hidden border border-border bg-black">
              <div class="aspect-video">
                <iframe
                  [src]="embedUrl()!"
                  class="w-full h-full"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowfullscreen
                  [title]="lec.titulo"
                ></iframe>
              </div>
            </div>
          } @else if (lec.url) {
            <div class="rounded-xl border border-border bg-card p-12 text-center space-y-4">
              <span class="text-5xl block">{{ tipoIcono(lec.tipo) }}</span>
              <p class="font-semibold text-lg">{{ lec.titulo }}</p>
              <a [href]="lec.url" target="_blank"
                class="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary">
                Abrir en nueva pestaña ↗
              </a>
            </div>
          }

          <!-- Info card -->
          <div class="rounded-xl border border-border bg-card p-5">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1 min-w-0">
                <h1 class="text-xl font-bold leading-snug">{{ lec.titulo }}</h1>
                <div class="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
                  @if (semana()) { <span>{{ semana()!.titulo }}</span> }
                  @if (lec.duracion) { <span>·</span><span>{{ lec.duracion }}</span> }
                </div>
                @if (lec.descripcion) {
                  <p class="mt-3 text-sm text-muted-foreground leading-relaxed">{{ lec.descripcion }}</p>
                }
              </div>
              <div class="shrink-0 flex flex-col items-end gap-2">
                <span class="rounded-full px-3 py-1 text-xs font-medium"
                  [class]="lec.publicado ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'">
                  {{ lec.publicado ? '● Publicada' : '○ Borrador' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Recursos -->
          <div class="rounded-xl border border-border bg-card p-5 space-y-4">
            <h2 class="font-semibold text-sm">Recursos adjuntos</h2>

            @if (recursos().length > 0) {
              <div class="space-y-2">
                @for (r of recursos(); track r.id) {
                  <div class="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary/30 transition-colors">
                    <span class="text-lg shrink-0">{{ tipoRecursoIcono(r.tipo) }}</span>
                    <span class="flex-1 font-medium min-w-0 truncate">{{ r.nombre }}</span>
                    <span class="text-xs text-muted-foreground uppercase shrink-0">{{ r.tipo }}</span>
                    <a [href]="r.url" target="_blank" class="text-xs text-primary hover:underline shrink-0">Ver ↗</a>
                    <button (click)="eliminarRecurso(r.id)"
                      class="text-destructive hover:bg-destructive/10 rounded px-1.5 py-0.5 text-xs shrink-0 transition-colors">✕</button>
                  </div>
                }
              </div>
            } @else {
              <p class="text-xs text-muted-foreground">Sin recursos adjuntos aún.</p>
            }

            <!-- Form agregar recurso -->
            @if (mostrarFormRecurso()) {
              <div class="grid gap-3 sm:grid-cols-3 rounded-lg border border-border p-3 bg-secondary/20">
                <div>
                  <label class="block text-xs font-medium mb-1">Nombre</label>
                  <input type="text" [(ngModel)]="formRecurso().nombre" placeholder="Slides del módulo"
                    class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">URL</label>
                  <input type="url" [(ngModel)]="formRecurso().url" placeholder="https://..."
                    class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium mb-1">Tipo</label>
                  <select [(ngModel)]="formRecurso().tipo" class="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm">
                    <option value="pdf">📋 PDF</option>
                    <option value="link">🔗 Link</option>
                    <option value="video">📹 Video</option>
                    <option value="documento">📄 Documento</option>
                  </select>
                </div>
                @if (errorRecurso()) {
                  <p class="sm:col-span-3 text-xs text-destructive">{{ errorRecurso() }}</p>
                }
                <div class="sm:col-span-3 flex justify-end gap-2">
                  <button (click)="mostrarFormRecurso.set(false); errorRecurso.set('')"
                    class="rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">Cancelar</button>
                  <button (click)="agregarRecurso()"
                    class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    Agregar
                  </button>
                </div>
              </div>
            } @else {
              <button (click)="mostrarFormRecurso.set(true)"
                class="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-secondary transition-colors">
                + Agregar recurso
              </button>
            }
          </div>

          <!-- Navegación prev / next -->
          <div class="flex items-center gap-4">
            @if (leccionAnterior()) {
              <a [routerLink]="['/clase', leccionAnterior()!.id]"
                class="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-secondary transition-colors">
                ← <span class="truncate max-w-[160px]">{{ leccionAnterior()!.titulo }}</span>
              </a>
            } @else { <div></div> }
            @if (leccionSiguiente()) {
              <a [routerLink]="['/clase', leccionSiguiente()!.id]"
                class="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-secondary transition-colors ml-auto">
                <span class="truncate max-w-[160px]">{{ leccionSiguiente()!.titulo }}</span> →
              </a>
            }
          </div>

          <!-- Comentarios -->
          <div class="rounded-xl border border-border bg-card p-5 space-y-6">
            <h2 class="font-semibold">Comentarios ({{ comentarios().length }})</h2>

            <!-- Form mentor -->
            <div class="flex gap-3">
              <div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground bg-primary shrink-0">
                {{ mentorAvatar() }}
              </div>
              <div class="flex-1 space-y-2">
                <textarea
                  [ngModel]="nuevoComentario()"
                  (ngModelChange)="nuevoComentario.set($event)"
                  rows="2"
                  placeholder="Dejá un comentario para los alumnos..."
                  class="w-full rounded-lg border border-border px-3 py-2 text-sm resize-none bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                ></textarea>
                <button (click)="enviarComentario()"
                  [disabled]="!nuevoComentario().trim()"
                  class="rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40">
                  Comentar
                </button>
              </div>
            </div>

            <!-- Lista de comentarios -->
            @for (c of comentarios(); track c.id) {
              <div class="space-y-3">
                <div class="flex gap-3">
                  <div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    [class]="c.esMentor ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'">
                    {{ c.avatar }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap mb-1">
                      <span class="text-sm font-semibold">{{ c.autor }}</span>
                      @if (c.esMentor) {
                        <span class="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Mentor</span>
                      }
                      <span class="text-xs text-muted-foreground">{{ tiempoRelativo(c.tiempo) }}</span>
                    </div>
                    <p class="text-sm leading-relaxed">{{ c.texto }}</p>
                    <button (click)="iniciarRespuesta(c.id)" class="mt-1.5 text-xs text-primary hover:underline">Responder</button>
                  </div>
                </div>

                @if (c.respuestas.length > 0) {
                  <div class="ml-12 space-y-3 border-l-2 border-border pl-4">
                    @for (r of c.respuestas; track r.id) {
                      <div class="flex gap-3">
                        <div class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                          [class]="r.esMentor ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'">
                          {{ r.avatar }}
                        </div>
                        <div class="flex-1 min-w-0">
                          <div class="flex items-center gap-2 flex-wrap mb-0.5">
                            <span class="text-sm font-semibold">{{ r.autor }}</span>
                            @if (r.esMentor) {
                              <span class="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Mentor</span>
                            }
                            <span class="text-xs text-muted-foreground">{{ tiempoRelativo(r.tiempo) }}</span>
                          </div>
                          <p class="text-sm leading-relaxed">{{ r.texto }}</p>
                        </div>
                      </div>
                    }
                  </div>
                }

                @if (getTextoRespuesta(c.id) !== null) {
                  <div class="ml-12 flex gap-3">
                    <div class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground shrink-0 bg-primary">
                      {{ mentorAvatar() }}
                    </div>
                    <div class="flex-1 space-y-2">
                      <textarea
                        [ngModel]="getTextoRespuesta(c.id)!"
                        (ngModelChange)="setTextoRespuesta(c.id, $event)"
                        rows="2"
                        placeholder="Tu respuesta..."
                        class="w-full rounded-lg border border-border px-3 py-2 text-sm resize-none bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                      ></textarea>
                      <div class="flex gap-2">
                        <button (click)="enviarRespuesta(c.id)"
                          [disabled]="!getTextoRespuesta(c.id)?.trim()"
                          class="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40">
                          Responder
                        </button>
                        <button (click)="cancelarRespuesta(c.id)"
                          class="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-secondary">
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }

            @if (comentarios().length === 0) {
              <p class="text-sm text-muted-foreground text-center py-4">Sin comentarios aún.</p>
            }
          </div>

        </div>

        <!-- ── SIDEBAR DERECHO ────────────────────────────────────────────── -->
        <aside class="w-72 shrink-0 hidden lg:block">
          <div class="sticky top-6 space-y-4">

            <!-- Panel de edición -->
            <div class="rounded-xl border border-border bg-card p-4 space-y-4">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Editar clase</p>
                @if (guardado()) {
                  <span class="text-xs text-success font-medium">✓ Guardado</span>
                }
              </div>

              <div class="space-y-3">
                <div>
                  <label class="block text-xs font-medium text-muted-foreground mb-1">Título</label>
                  <input type="text" [(ngModel)]="editForm().titulo"
                    class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-muted-foreground mb-1">URL del video</label>
                  <input type="url" [(ngModel)]="editForm().url"
                    placeholder="https://youtube.com/watch?v=..."
                    class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-muted-foreground mb-1">Duración</label>
                  <input type="text" [(ngModel)]="editForm().duracion"
                    placeholder="25 min"
                    class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-muted-foreground mb-1">Descripción</label>
                  <textarea [(ngModel)]="editForm().descripcion"
                    rows="3"
                    placeholder="Descripción breve..."
                    class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none">
                  </textarea>
                </div>
                <div class="flex items-center gap-2">
                  <input type="checkbox" [(ngModel)]="editForm().publicado" id="pub-check" class="rounded border-border" />
                  <label for="pub-check" class="text-xs">Publicada (visible para alumnos)</label>
                </div>
              </div>

              @if (errorEdicion()) {
                <p class="text-xs text-destructive">{{ errorEdicion() }}</p>
              }

              <button (click)="guardarCambios()"
                class="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                Guardar cambios
              </button>
            </div>

            <!-- Tabla de contenidos -->
            <div class="rounded-xl border border-border bg-card p-4 space-y-3">
              <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {{ semana()?.titulo ?? 'Contenido' }}
              </p>
              <div class="space-y-1">
                @for (l of leccionesDeSemana(); track l.id) {
                  <a [routerLink]="['/clase', l.id]"
                    class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors"
                    [class]="l.id === leccionId()
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'">
                    <span class="text-base shrink-0">{{ tipoIcono(l.tipo) }}</span>
                    <span class="flex-1 min-w-0 truncate leading-snug">{{ l.titulo }}</span>
                    <span class="text-[10px] shrink-0 rounded px-1 py-0.5"
                      [class]="l.publicado ? 'text-success' : 'text-muted-foreground'">
                      {{ l.publicado ? '●' : '○' }}
                    </span>
                  </a>
                }
              </div>
              <div class="pt-2 border-t border-border">
                <a routerLink="/clase" class="text-xs text-muted-foreground hover:text-foreground hover:underline">
                  ← Gestión de contenido
                </a>
              </div>
            </div>

          </div>
        </aside>

      </div>
    } @else {
      <div class="rounded-xl border border-border bg-card p-16 text-center space-y-4">
        <p class="text-4xl">🔍</p>
        <p class="font-medium">Clase no encontrada</p>
        <a routerLink="/clase" class="text-sm text-primary hover:underline">← Volver a gestión de contenido</a>
      </div>
    }
  `,
})
export class MentorLeccionVisorComponent implements OnInit, OnDestroy {
  private sub!: Subscription;

  leccionId = signal<number>(0);

  leccion = computed(() =>
    this.contenido.lecciones().find((l) => l.id === this.leccionId())
  );

  semana = computed(() => {
    const l = this.leccion();
    return l ? this.contenido.semanas().find((s) => s.numero === l.semanaNumero) : undefined;
  });

  leccionesDeSemana = computed(() => {
    const l = this.leccion();
    if (!l) return [];
    return [...this.contenido.lecciones()]
      .filter((x) => x.semanaNumero === l.semanaNumero)
      .sort((a, b) => a.orden - b.orden);
  });

  leccionAnterior = computed(() => {
    const idx = this.leccionesDeSemana().findIndex((l) => l.id === this.leccionId());
    return idx > 0 ? this.leccionesDeSemana()[idx - 1] : undefined;
  });

  leccionSiguiente = computed(() => {
    const lista = this.leccionesDeSemana();
    const idx = lista.findIndex((l) => l.id === this.leccionId());
    return idx < lista.length - 1 ? lista[idx + 1] : undefined;
  });

  embedUrl = computed((): SafeResourceUrl | null => {
    const l = this.leccion();
    if (!l || l.tipo !== 'video') return null;
    const videoId = this.extractYouTubeId(l.url);
    if (!videoId) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`
    );
  });

  recursos = computed(() => this.contenido.getRecursosDeLeccion(this.leccionId()));
  comentarios = computed(() => this.contenido.getComentariosDeLeccion(this.leccionId()));

  // Edit form
  editForm = signal<{ titulo: string; url: string; duracion: string; descripcion: string; publicado: boolean }>({
    titulo: '', url: '', duracion: '', descripcion: '', publicado: true,
  });
  errorEdicion = signal('');
  guardado = signal(false);
  private guardadoTimer: ReturnType<typeof setTimeout> | null = null;

  // Recursos form
  mostrarFormRecurso = signal(false);
  formRecurso = signal<{ nombre: string; url: string; tipo: 'pdf' | 'link' | 'video' | 'documento' }>({
    nombre: '', url: '', tipo: 'link',
  });
  errorRecurso = signal('');

  // Comentarios
  nuevoComentario = signal('');
  private _respondiendo = signal<Record<number, string | null>>({});

  constructor(
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer,
    public contenido: ContenidoService,
    private auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.leccionId.set(id);
      this._respondiendo.set({});
      this.guardado.set(false);
      // Pre-cargar el form con los datos actuales
      const lec = this.contenido.lecciones().find((l) => l.id === id);
      if (lec) {
        this.editForm.set({
          titulo: lec.titulo,
          url: lec.url,
          duracion: lec.duracion ?? '',
          descripcion: lec.descripcion ?? '',
          publicado: lec.publicado,
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.guardadoTimer) clearTimeout(this.guardadoTimer);
  }

  mentorAvatar(): string {
    return this.auth.user()?.avatar ?? 'M';
  }

  guardarCambios(): void {
    const f = this.editForm();
    if (!f.titulo.trim()) { this.errorEdicion.set('El título es obligatorio.'); return; }
    if (!f.url.trim()) { this.errorEdicion.set('La URL es obligatoria.'); return; }
    this.errorEdicion.set('');
    this.contenido.updateLeccion(this.leccionId(), {
      titulo: f.titulo.trim(),
      url: f.url.trim(),
      duracion: f.duracion.trim() || undefined,
      descripcion: f.descripcion.trim() || undefined,
      publicado: f.publicado,
    });
    this.guardado.set(true);
    if (this.guardadoTimer) clearTimeout(this.guardadoTimer);
    this.guardadoTimer = setTimeout(() => this.guardado.set(false), 3000);
  }

  agregarRecurso(): void {
    const f = this.formRecurso();
    if (!f.nombre.trim()) { this.errorRecurso.set('El nombre es obligatorio.'); return; }
    if (!f.url.trim()) { this.errorRecurso.set('La URL es obligatoria.'); return; }
    this.contenido.addRecurso(this.leccionId(), { nombre: f.nombre.trim(), url: f.url.trim(), tipo: f.tipo });
    this.formRecurso.set({ nombre: '', url: '', tipo: 'link' });
    this.errorRecurso.set('');
    this.mostrarFormRecurso.set(false);
  }

  eliminarRecurso(id: number): void {
    this.contenido.removeRecurso(id);
  }

  enviarComentario(): void {
    const texto = this.nuevoComentario().trim();
    const user = this.auth.user();
    if (!texto || !user) return;
    this.contenido.addComentario(this.leccionId(), null, user.nombre, user.avatar, texto, true);
    this.nuevoComentario.set('');
  }

  getTextoRespuesta(comentarioId: number): string | null {
    return this._respondiendo()[comentarioId] ?? null;
  }

  setTextoRespuesta(comentarioId: number, value: string): void {
    this._respondiendo.update((m) => ({ ...m, [comentarioId]: value }));
  }

  iniciarRespuesta(comentarioId: number): void {
    this._respondiendo.update((m) => ({ ...m, [comentarioId]: '' }));
  }

  cancelarRespuesta(comentarioId: number): void {
    this._respondiendo.update((m) => {
      const copy = { ...m };
      delete copy[comentarioId];
      return copy;
    });
  }

  enviarRespuesta(comentarioId: number): void {
    const texto = (this._respondiendo()[comentarioId] ?? '').trim();
    const user = this.auth.user();
    if (!texto || !user) return;
    this.contenido.addRespuesta(comentarioId, null, user.nombre, user.avatar, texto, true);
    this.cancelarRespuesta(comentarioId);
  }

  tiempoRelativo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'ahora';
    if (mins < 60) return `hace ${mins} min`;
    const hs = Math.floor(mins / 60);
    if (hs < 24) return `hace ${hs} h`;
    return `hace ${Math.floor(hs / 24)} días`;
  }

  tipoIcono(tipo: Leccion['tipo']): string {
    return { video: '📹', ejercicio: '📝', documento: '📄' }[tipo] ?? '📌';
  }

  tipoRecursoIcono(tipo: string): string {
    return ({ pdf: '📋', link: '🔗', video: '📹', documento: '📄' } as Record<string, string>)[tipo] ?? '📎';
  }

  private extractYouTubeId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?(?:.*&)?v=)([^&\s]+)/,
      /(?:youtu\.be\/)([^?\s]+)/,
      /(?:youtube\.com\/embed\/)([^?\s]+)/,
    ];
    for (const p of patterns) {
      const m = url.match(p);
      if (m) return m[1];
    }
    return null;
  }
}

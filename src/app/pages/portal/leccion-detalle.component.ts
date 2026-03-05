import { Component, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { ContenidoService } from '../../core/services/contenido.service';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Leccion } from '../../core/models/academy.models';

@Component({
  selector: 'app-leccion-detalle',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (leccion(); as lec) {
      <div class="flex gap-6 w-full">

        <!-- ── COLUMNA PRINCIPAL ── -->
        <div class="flex-1 min-w-0 space-y-5">

          <!-- Breadcrumb -->
          <nav class="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
            <a routerLink="/portal/clases" class="hover:text-foreground">Clases</a>
            <span>/</span>
            @if (semana()) { <span>{{ semana()!.titulo }}</span> <span>/</span> }
            <span class="text-foreground font-medium truncate">{{ lec.titulo }}</span>
          </nav>

          <!-- PLAYER / RECURSO -->
          @if (lec.tipo === 'video' && embedUrl()) {
            <div class="rounded-xl overflow-hidden border border-border bg-black">
              <div class="aspect-video">
                <iframe
                  [src]="embedUrl()!"
                  class="w-full h-full"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowfullscreen
                  title="{{ lec.titulo }}"
                ></iframe>
              </div>
            </div>
          } @else {
            <div class="rounded-xl border border-border bg-card p-12 text-center space-y-4">
              <span class="text-5xl block">{{ tipoIcono(lec.tipo) }}</span>
              <p class="font-semibold text-lg">{{ lec.titulo }}</p>
              <a [href]="lec.url" target="_blank" (click)="marcarCompleta()"
                class="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Abrir recurso →
              </a>
            </div>
          }

          <!-- Info + Marcar vista -->
          <div class="rounded-xl border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-start gap-4">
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
              @if (isCompleta()) {
                <span class="flex items-center gap-1.5 rounded-full bg-success/10 px-4 py-2 text-sm font-medium text-success">
                  ✓ Clase vista
                </span>
                <button (click)="desmarcarCompleta()"
                  class="text-xs text-muted-foreground hover:text-foreground hover:underline">
                  Marcar como no vista
                </button>
              } @else {
                <button (click)="marcarCompleta()"
                  class="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                  ✓ Marcar como vista
                </button>
              }
            </div>
          </div>

          <!-- Recursos adjuntos -->
          @if (recursos().length > 0) {
            <div class="rounded-xl border border-border bg-card p-5 space-y-3">
              <h2 class="font-semibold text-sm">Recursos de esta clase</h2>
              <div class="space-y-2">
                @for (r of recursos(); track r.id) {
                  <a [href]="r.url" target="_blank"
                    class="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary/50 transition-colors group">
                    <span class="text-lg">{{ tipoRecursoIcono(r.tipo) }}</span>
                    <span class="flex-1 font-medium group-hover:text-primary transition-colors">{{ r.nombre }}</span>
                    <span class="text-xs text-muted-foreground uppercase">{{ r.tipo }}</span>
                    <span class="text-muted-foreground text-xs">↗</span>
                  </a>
                }
              </div>
            </div>
          }

          <!-- Navegación prev / next -->
          <div class="flex items-center gap-4">
            @if (leccionAnterior()) {
              <a [routerLink]="['/portal/clase', leccionAnterior()!.id]"
                class="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-secondary transition-colors">
                ← <span class="truncate max-w-[160px]">{{ leccionAnterior()!.titulo }}</span>
              </a>
            } @else { <div></div> }
            @if (leccionSiguiente()) {
              <a [routerLink]="['/portal/clase', leccionSiguiente()!.id]"
                class="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-secondary transition-colors ml-auto">
                <span class="truncate max-w-[160px]">{{ leccionSiguiente()!.titulo }}</span> →
              </a>
            }
          </div>

          <!-- Comentarios -->
          <div class="rounded-xl border border-border bg-card p-5 space-y-6">
            <h2 class="font-semibold">Comentarios ({{ comentarios().length }})</h2>

            <!-- Formulario nuevo comentario -->
            @if (portalAlumno.alumno(); as alumno) {
              <div class="flex gap-3">
                <div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-white bg-primary shrink-0">
                  {{ alumno.avatar }}
                </div>
                <div class="flex-1 space-y-2">
                  <textarea
                    [ngModel]="nuevoComentario()"
                    (ngModelChange)="nuevoComentario.set($event)"
                    rows="2"
                    placeholder="Escribí tu comentario..."
                    class="w-full rounded-lg border border-border px-3 py-2 text-sm resize-none bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                  ></textarea>
                  <button (click)="enviarComentario()"
                    [disabled]="!nuevoComentario().trim()"
                    class="rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-40">
                    Comentar
                  </button>
                </div>
              </div>
            }

            <!-- Lista de comentarios -->
            @for (c of comentarios(); track c.id) {
              <div class="space-y-3">
                <div class="flex gap-3">
                  <div class="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    [class]="c.esMentor ? 'bg-primary' : 'bg-muted text-muted-foreground'">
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
                    <button (click)="iniciarRespuesta(c.id)"
                      class="mt-1.5 text-xs text-primary hover:underline">
                      Responder
                    </button>
                  </div>
                </div>

                <!-- Respuestas existentes -->
                @if (c.respuestas.length > 0) {
                  <div class="ml-12 space-y-3 border-l-2 border-border pl-4">
                    @for (r of c.respuestas; track r.id) {
                      <div class="flex gap-3">
                        <div class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          [class]="r.esMentor ? 'bg-primary' : 'bg-muted text-muted-foreground'">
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

                <!-- Form respuesta inline -->
                @if (getTextoRespuesta(c.id) !== null) {
                  <div class="ml-12 flex gap-3">
                    <div class="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 bg-muted text-muted-foreground">
                      {{ portalAlumno.alumno()?.avatar }}
                    </div>
                    <div class="flex-1 space-y-2">
                      <textarea
                        [ngModel]="getTextoRespuesta(c.id)!"
                        (ngModelChange)="setTextoRespuesta(c.id, $event)"
                        rows="2"
                        placeholder="Escribí tu respuesta..."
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
              <p class="text-sm text-muted-foreground text-center py-6">Sé el primero en comentar esta clase.</p>
            }
          </div>
        </div>

        <!-- ── SIDEBAR: tabla de contenidos ── -->
        <aside class="w-72 shrink-0 hidden lg:block">
          <div class="sticky top-6 rounded-xl border border-border bg-card p-4 space-y-3">
            <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {{ semana()?.titulo ?? 'Contenido' }}
            </p>
            <div class="space-y-1">
              @for (l of leccionesDeSemana(); track l.id) {
                <a [routerLink]="['/portal/clase', l.id]"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors"
                  [class]="l.id === leccionId()
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'">
                  <span class="text-base shrink-0">
                    {{ contenido.isCompleta(alumnoId(), l.id) ? '✅' : tipoIcono(l.tipo) }}
                  </span>
                  <span class="flex-1 min-w-0 truncate leading-snug">{{ l.titulo }}</span>
                  @if (l.duracion) {
                    <span class="text-xs shrink-0 opacity-70">{{ l.duracion }}</span>
                  }
                </a>
              }
            </div>
            <div class="pt-2 border-t border-border">
              <a routerLink="/portal/clases"
                class="text-xs text-muted-foreground hover:text-foreground hover:underline">
                ← Todas las semanas
              </a>
            </div>
          </div>
        </aside>

      </div>
    } @else {
      <div class="rounded-xl border border-border bg-card p-16 text-center space-y-4">
        <p class="text-4xl">🔍</p>
        <p class="font-medium">Clase no encontrada</p>
        <a routerLink="/portal/clases" class="text-sm text-primary hover:underline">← Volver a mis clases</a>
      </div>
    }
  `,
})
export class LeccionDetalleComponent implements OnInit, OnDestroy {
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
      .filter((x) => x.semanaNumero === l.semanaNumero && x.publicado)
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

  alumnoId = computed(() => this.portalAlumno.alumno()?.id ?? 0);
  isCompleta = computed(() => this.contenido.isCompleta(this.alumnoId(), this.leccionId()));
  recursos = computed(() => this.contenido.getRecursosDeLeccion(this.leccionId()));
  comentarios = computed(() => this.contenido.getComentariosDeLeccion(this.leccionId()));

  nuevoComentario = signal('');
  private _respondiendo = signal<Record<number, string | null>>({});

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sanitizer: DomSanitizer,
    public contenido: ContenidoService,
    public portalAlumno: PortalAlumnoService,
    private academy: AcademyDataService
  ) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.leccionId.set(id);
      this._respondiendo.set({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  marcarCompleta(): void {
    this.contenido.marcarCompleta(this.alumnoId(), this.leccionId());
  }

  desmarcarCompleta(): void {
    this.contenido.desmarcarCompleta(this.alumnoId(), this.leccionId());
  }

  enviarComentario(): void {
    const texto = this.nuevoComentario().trim();
    const alumno = this.portalAlumno.alumno();
    if (!texto || !alumno) return;
    this.contenido.addComentario(this.leccionId(), alumno.id, alumno.nombre, alumno.avatar, texto, false);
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
    const alumno = this.portalAlumno.alumno();
    if (!texto || !alumno) return;
    this.contenido.addRespuesta(comentarioId, alumno.id, alumno.nombre, alumno.avatar, texto, false);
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

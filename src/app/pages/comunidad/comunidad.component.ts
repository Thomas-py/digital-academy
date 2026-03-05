import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ComunidadService } from '../../core/services/comunidad.service';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { CanalPost } from '../../core/models/academy.models';

type CanalId = 'presentaciones' | 'dudas' | 'resultados';

@Component({
  selector: 'app-comunidad',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Comunidad</h1>
          <p class="text-sm text-muted-foreground mt-1">Canales por tópicos · Sin salir de la plataforma</p>
        </div>
        <a routerLink="/mensajes" class="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-secondary flex items-center gap-2 inline-flex w-fit">
          <span>💬</span> Ver tickets
        </a>
      </div>

      <div class="flex gap-2 overflow-x-auto pb-2">
        @for (c of comunidad.canales; track c.id) {
          <button
            (click)="canalActivo.set(c.id)"
            [class.bg-primary]="canalActivo() === c.id"
            [class.text-primary-foreground]="canalActivo() === c.id"
            [class.border-primary]="canalActivo() === c.id"
            class="rounded-lg border border-border px-4 py-2 text-sm font-medium whitespace-nowrap hover:bg-secondary transition-colors"
          >
            {{ c.icono }} {{ c.nombre }}
          </button>
        }
      </div>

      <div class="grid gap-6 lg:grid-cols-3">
        <div class="lg:col-span-2 space-y-4">
          @if (canalInfo(); as c) {
            <p class="text-sm text-muted-foreground">{{ c.desc }}</p>
            <div class="rounded-xl border border-border bg-card p-4">
              <div class="flex gap-3 mb-4">
                <input
                  [(ngModel)]="nuevoPost"
                  type="text"
                  [placeholder]="'Escribir en ' + c.nombre + '...'"
                  class="flex-1 rounded-lg border border-border px-3 py-2 text-sm"
                  (keydown.enter)="publicar()"
                />
                <button (click)="publicar()" [disabled]="!nuevoPost.trim()" class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">
                  Publicar
                </button>
              </div>
              <div class="space-y-4">
                @for (p of postsCanal(); track p.id) {
                  <div class="flex items-start gap-3 py-3 border-b border-border last:border-0" [class.border-l-4]="p.tipo === 'mentor'" [class.border-l-primary]="p.tipo === 'mentor'">
                    <div class="h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0" [ngClass]="p.tipo === 'mentor' ? 'bg-primary/10 text-primary' : 'bg-muted'">{{ p.avatar }}</div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-semibold">{{ p.autor }}</span>
                        @if (p.tipo === 'mentor') { <span class="rounded-full px-2 py-0.5 text-[10px] bg-primary/10 text-primary">Mentor</span> }
                        <span class="text-xs text-muted-foreground">{{ p.tiempo }}</span>
                        @if (p.alumnoId) {
                          <a [routerLink]="['/estudiantes', p.alumnoId]" class="text-xs text-primary hover:underline">Ver perfil</a>
                        }
                      </div>
                      <p class="text-sm mt-1">{{ p.texto }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>
        <div class="space-y-4">
          <div class="rounded-xl border border-border bg-card p-5">
            <h3 class="font-semibold mb-3">Resumen</h3>
            <p class="text-sm text-muted-foreground mb-4">Actividad de la comunidad</p>
            <div class="space-y-2 text-sm">
              <p><span class="font-semibold">{{ comunidad.posts().length }}</span> publicaciones</p>
              <p><span class="font-semibold">{{ comunidad.getTicketsAbiertos().length }}</span> tickets abiertos</p>
            </div>
          </div>
          <div class="rounded-xl border border-border bg-card p-5">
            <h3 class="font-semibold mb-3">Canales</h3>
            <ul class="text-sm text-muted-foreground space-y-2">
              <li>· <strong>Presentaciones</strong> — Dales la bienvenida</li>
              <li>· <strong>Dudas Técnicas</strong> — Resolvé en público</li>
              <li>· <strong>Resultados</strong> — Celebrá los avances</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ComunidadComponent {
  canalActivo = signal<CanalId>('presentaciones');
  nuevoPost = '';
  comunidad = this.comunidadSvc;

  canalInfo = computed(() => {
    const id = this.canalActivo();
    return this.comunidad.canales.find((c) => c.id === id);
  });

  postsCanal = computed(() => {
    return this.comunidad.getPostsByCanal(this.canalActivo());
  });

  constructor(
    private comunidadSvc: ComunidadService,
    private academy: AcademyDataService
  ) {}

  publicar(): void {
    const texto = this.nuevoPost.trim();
    if (!texto) return;
    this.comunidad.addPost(
      this.canalActivo(),
      this.academy.config.mentor.nombre,
      this.academy.config.mentor.avatar,
      null,
      texto,
      'mentor'
    );
    this.nuevoPost = '';
  }
}

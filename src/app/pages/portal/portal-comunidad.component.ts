import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { ComunidadService } from '../../core/services/comunidad.service';

@Component({
  selector: 'app-portal-comunidad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (portal.alumno(); as a) {
      <div class="space-y-6 w-full">
        <div>
          <h1 class="text-2xl font-bold">Comunidad</h1>
          <p class="text-sm text-muted-foreground mt-1">Canales por tópico · Sin salir de la plataforma</p>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <div class="flex gap-2 mb-4 flex-wrap">
            @for (c of comunidad.canales; track c.id) {
              <button
                (click)="canalActivo.set(c.id)"
                [class.bg-primary]="canalActivo() === c.id"
                [class.text-primary-foreground]="canalActivo() === c.id"
                class="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-secondary transition-colors"
              >
                {{ c.icono }} {{ c.nombre }}
              </button>
            }
          </div>
          <div class="space-y-3 max-h-80 overflow-y-auto">
            @for (p of postsCanal(); track p.id) {
              <div
                class="flex gap-2 text-sm py-2 border-b border-border last:border-0"
                [class.border-l-4]="p.tipo === 'mentor'"
                [class.border-l-primary]="p.tipo === 'mentor'"
                [class.pl-2]="p.tipo === 'mentor'"
              >
                <span class="font-semibold shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-muted">{{ p.avatar }}</span>
                <div class="flex-1 min-w-0">
                  <span class="font-medium">{{ p.autor }}</span>
                  <span class="text-muted-foreground"> · {{ p.tiempo }}</span>
                  <p class="text-muted-foreground mt-0.5">{{ p.texto }}</p>
                </div>
              </div>
            }
          </div>
          <div class="flex gap-2 mt-4">
            <input
              [(ngModel)]="nuevoPost"
              placeholder="Escribir..."
              class="flex-1 rounded-lg border border-border px-3 py-2 text-sm"
              (keydown.enter)="publicar()"
            />
            <button
              (click)="publicar()"
              [disabled]="!nuevoPost.trim()"
              class="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50 hover:opacity-90"
            >
              Publicar
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class PortalComunidadComponent {
  canalActivo = signal<'presentaciones' | 'dudas' | 'resultados'>('presentaciones');
  nuevoPost = '';

  postsCanal = computed(() => this.comunidad.getPostsByCanal(this.canalActivo()));

  constructor(
    public portal: PortalAlumnoService,
    public comunidad: ComunidadService
  ) {}

  publicar(): void {
    const a = this.portal.alumno();
    const txt = this.nuevoPost.trim();
    if (!a || !txt) return;
    this.comunidad.addPost(this.canalActivo(), a.nombre, a.avatar, a.id, txt, 'alumno');
    this.nuevoPost = '';
  }
}

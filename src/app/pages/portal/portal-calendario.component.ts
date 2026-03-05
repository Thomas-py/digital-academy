import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';
import { TenantService } from '../../core/services/tenant.service';
import type { EventoCalendario } from '../../core/models/academy.models';

@Component({
  selector: 'app-portal-calendario',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6 w-full">
      <div>
        <h1 class="text-2xl font-bold">Calendario</h1>
        <p class="text-sm text-muted-foreground mt-1">Fechas importantes: eventos presenciales, llamadas grupales, clases en vivo. Activá recordatorios para recibir avisos en la plataforma y por email.</p>
      </div>

      @if (calendarEmbedUrl) {
        <div class="rounded-xl border border-border bg-card overflow-hidden">
          <div class="p-4 border-b border-border font-semibold text-sm">Calendario de la academia</div>
          <div class="aspect-video min-h-[500px]">
            <iframe
              [src]="calendarEmbedUrl"
              class="w-full h-full min-h-[500px] border-0"
              frameborder="0"
              title="Google Calendar"
            ></iframe>
          </div>
        </div>
      }

      <div class="space-y-4">
        <h3 class="font-semibold text-sm text-muted-foreground">Eventos destacados</h3>
        @for (e of portal.eventos(); track e.id) {
          <div class="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-2xl">{{ tipoIcono(e.tipo) }}</span>
                <h3 class="font-semibold">{{ e.titulo }}</h3>
              </div>
              <p class="text-sm text-muted-foreground">{{ formatFecha(e.fecha) }}</p>
              @if (e.descripcion) {
                <p class="text-sm mt-2">{{ e.descripcion }}</p>
              }
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  [checked]="e.recordatorioActivo"
                  (change)="toggleRecordatorio(e.id)"
                  class="rounded border-border"
                />
                <span class="text-sm">Recordatorio</span>
              </label>
              @if (e.recordatorioActivo) {
                <span class="text-xs text-success">✓ Plataforma + email</span>
              }
            </div>
          </div>
        }
      </div>

      @if (portal.eventos().length === 0) {
        <div class="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
          No hay eventos programados por el momento.
        </div>
      }
    </div>
  `,
})
export class PortalCalendarioComponent implements OnInit {
  calendarEmbedUrl: SafeResourceUrl | null = null;

  constructor(
    public portal: PortalAlumnoService,
    private tenant: TenantService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const url = (this.tenant.branding().googleCalendarEmbedUrl ?? this.portal.googleCalendarEmbedUrl()).trim();
    if (url) {
      this.calendarEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }

  tipoIcono(tipo: EventoCalendario['tipo']): string {
    switch (tipo) {
      case 'presencial': return '📍';
      case 'llamada_grupal': return '📞';
      case 'clase_vivo': return '🎬';
      default: return '📌';
    }
  }

  formatFecha(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  toggleRecordatorio(eventoId: number): void {
    this.portal.toggleRecordatorio(eventoId);
  }
}

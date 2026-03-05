import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PortalAlumnoService } from '../../core/services/portal-alumno.service';

@Component({
  selector: 'app-portal-agendar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 w-full">
      <div>
        <h1 class="text-2xl font-bold">Agendar llamada</h1>
        <p class="text-sm text-muted-foreground mt-1">Reservá un horario con tu mentor para resolver dudas o profundizar en temas</p>
      </div>

      @if (portal.calendlyActivado()) {
        <div class="rounded-xl border border-border bg-card overflow-hidden">
          <div class="p-4 border-b border-border font-semibold">Seleccioná tu horario</div>
          <div class="aspect-[4/3] min-h-[500px]">
            <iframe
              [src]="calendlyUrl"
              class="w-full h-full border-0"
              title="Calendly"
            ></iframe>
          </div>
        </div>
      } @else {
        <div class="rounded-xl border border-border bg-card p-8 text-center">
          <div class="text-5xl mb-4">📅</div>
          <h3 class="font-semibold text-lg mb-2">Agendamiento no disponible aún</h3>
          <p class="text-muted-foreground text-sm max-w-md mx-auto mb-6">
            Tu mentor activará la opción de agendar llamada una vez que hayas acordado los detalles por mensaje.
            Escribile primero en la sección de Mensajes para coordinar.
          </p>
          <a routerLink="/portal/mensajes" class="inline-flex rounded-lg bg-primary px-5 py-2.5 text-primary-foreground font-medium hover:opacity-90">
            Ir a Mensajes
          </a>
        </div>
      }
    </div>
  `,
})
export class PortalAgendarComponent {
  calendlyUrl: SafeResourceUrl;

  constructor(
    public portal: PortalAlumnoService,
    private sanitizer: DomSanitizer
  ) {
    const url = portal.calendlyUrl() || 'https://calendly.com/ejemplo-mentor/30min';
    this.calendlyUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url + (url.includes('?') ? '&' : '?') + 'embed_domain=academyos');
  }
}

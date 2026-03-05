import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';

@Component({
  selector: 'app-branding',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex items-center gap-3 mb-2">
        <a routerLink="/admin" class="text-sm text-muted-foreground hover:text-foreground">← Panel Admin</a>
      </div>
      <div>
        <h1 class="text-2xl font-bold">Custom Branding</h1>
        <p class="text-sm text-muted-foreground mt-1">Logo, colores y dominio personalizado</p>
      </div>

      <form (ngSubmit)="save()" class="space-y-6">
        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Identidad visual</h3>
          <div class="space-y-4">
            <div><label class="block text-sm font-medium mb-2">Nombre de la academia</label><input type="text" [(ngModel)]="form.nombreAcademia" name="nombreAcademia" class="w-full rounded-lg border border-border px-4 py-2" placeholder="Mi Academia"></div>
            <div><label class="block text-sm font-medium mb-2">URL del logo</label><input type="url" [(ngModel)]="form.logoUrl" name="logoUrl" class="w-full rounded-lg border border-border px-4 py-2" placeholder="https://..."></div>
            @if (form.logoUrl) {
              <div class="flex items-center gap-3"><img [src]="form.logoUrl" alt="Logo" class="h-12 object-contain" (error)="form.logoUrl=''"><span class="text-xs text-muted-foreground">Vista previa</span></div>
            }
          </div>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Colores</h3>
          <div class="grid gap-4 sm:grid-cols-3">
            <div><label class="block text-sm font-medium mb-2">Principal</label><div class="flex gap-2"><input type="color" [(ngModel)]="form.primary" name="primary" class="h-10 w-14 rounded cursor-pointer"><input type="text" [(ngModel)]="form.primary" class="flex-1 rounded-lg border border-border px-3 py-2 text-sm"></div></div>
            <div><label class="block text-sm font-medium mb-2">Secundario</label><div class="flex gap-2"><input type="color" [(ngModel)]="form.secondary" name="secondary" class="h-10 w-14 rounded cursor-pointer"><input type="text" [(ngModel)]="form.secondary" class="flex-1 rounded-lg border border-border px-3 py-2 text-sm"></div></div>
            <div><label class="block text-sm font-medium mb-2">Acento</label><div class="flex gap-2"><input type="color" [(ngModel)]="form.accent" name="accent" class="h-10 w-14 rounded cursor-pointer"><input type="text" [(ngModel)]="form.accent" class="flex-1 rounded-lg border border-border px-3 py-2 text-sm"></div></div>
          </div>
          <div class="mt-4 p-4 rounded-lg border border-border" [style.background]="form.primary" [style.color]="form.accent">Vista previa del tema</div>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Dominio personalizado</h3>
          <div><label class="block text-sm font-medium mb-2">Subdominio o dominio propio</label><input type="text" [(ngModel)]="form.dominio" name="dominio" class="w-full rounded-lg border border-border px-4 py-2" placeholder="academia.tu-mentor.com"></div>
          <p class="text-xs text-muted-foreground mt-2">Para activar dominios propios contactá a soporte.</p>
        </div>

        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-semibold mb-4">Google Calendar</h3>
          <div><label class="block text-sm font-medium mb-2">URL del iframe para integrar calendario</label><input type="url" [(ngModel)]="form.googleCalendarEmbedUrl" name="googleCalendarEmbedUrl" class="w-full rounded-lg border border-border px-4 py-2" placeholder="https://calendar.google.com/calendar/embed?src=..."></div>
          <p class="text-xs text-muted-foreground mt-2">En Google Calendar → Configuración del calendario → Integrar calendario → copiá la URL del iframe.</p>
        </div>

        <button type="submit" class="rounded-lg bg-primary px-6 py-2 text-primary-foreground font-medium">Guardar cambios</button>
      </form>
    </div>
  `,
})
export class BrandingComponent {
  form: { nombreAcademia: string; logoUrl: string; primary: string; secondary: string; accent: string; dominio: string; googleCalendarEmbedUrl: string } = {
    nombreAcademia: '',
    logoUrl: '',
    primary: '#2563eb',
    secondary: '#64748b',
    accent: '#10b981',
    dominio: '',
    googleCalendarEmbedUrl: '',
  };

  constructor(public tenant: TenantService) {
    const b = tenant.branding();
    this.form = {
      nombreAcademia: b.nombreAcademia,
      logoUrl: b.logoUrl,
      primary: b.colores.primary,
      secondary: b.colores.secondary ?? '#64748b',
      accent: b.colores.accent ?? '#10b981',
      dominio: b.dominio,
      googleCalendarEmbedUrl: b.googleCalendarEmbedUrl ?? '',
    };
  }

  save(): void {
    const f = this.form;
    this.tenant.updateBranding({
      nombreAcademia: f.nombreAcademia,
      logoUrl: f.logoUrl,
      colores: { primary: f.primary, secondary: f.secondary, accent: f.accent },
      dominio: f.dominio,
      googleCalendarEmbedUrl: f.googleCalendarEmbedUrl || undefined,
    });
  }
}

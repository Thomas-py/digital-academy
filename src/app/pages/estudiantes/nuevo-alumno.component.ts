import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AcademyDataService } from '../../core/services/academy-data.service';
import { TenantService } from '../../core/services/tenant.service';

@Component({
  selector: 'app-nuevo-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Nuevo Alumno</h1>
        <p class="text-sm text-muted-foreground">Ingreso manual · Onboarding automático</p>
      </div>

      <div class="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
        Al hacer clic en "Crear alumno", se dispara: creación de usuario, email de bienvenida y contrato.
      </div>

      <form (ngSubmit)="onSubmit()" class="space-y-6 rounded-xl border border-border bg-card p-6">
        <div class="grid gap-6 sm:grid-cols-2">
          <div><label class="block text-sm font-medium mb-2">Nombre *</label><input type="text" [(ngModel)]="nombre" name="nombre" required class="w-full rounded-lg border px-4 py-2"></div>
          <div><label class="block text-sm font-medium mb-2">Apellido *</label><input type="text" [(ngModel)]="apellido" name="apellido" required class="w-full rounded-lg border px-4 py-2"></div>
        </div>
        <div class="grid gap-6 sm:grid-cols-2">
          <div><label class="block text-sm font-medium mb-2">Email *</label><input type="email" [(ngModel)]="email" name="email" required class="w-full rounded-lg border px-4 py-2"></div>
          <div><label class="block text-sm font-medium mb-2">Teléfono</label><input type="tel" [(ngModel)]="telefono" name="telefono" class="w-full rounded-lg border px-4 py-2"></div>
        </div>
        <div><label class="block text-sm font-medium mb-2">Programa</label><select [(ngModel)]="programa" name="programa" class="w-full rounded-lg border px-4 py-2">@for (p of tenant.programas(); track p.id) {<option [value]="p.nombre">{{ p.nombre }}</option>}</select></div>
        <div>
          <label class="block text-sm font-medium mb-2">Estructura de pago</label>
          <div class="flex gap-2"><button type="button" (click)="tipoPago='unico'" [class.bg-primary]="tipoPago==='unico'" [class.text-primary-foreground]="tipoPago==='unico'" class="rounded-lg px-4 py-2 border">Pago único</button><button type="button" (click)="tipoPago='cuotas'" [class.bg-primary]="tipoPago==='cuotas'" [class.text-primary-foreground]="tipoPago==='cuotas'" class="rounded-lg px-4 py-2 border">Cuotas</button></div>
          @if (tipoPago === 'cuotas') {
            <div class="flex gap-2 mt-2">@for (n of cuotasOpts; track n) {<button type="button" (click)="numCuotas=n" [class.bg-primary]="numCuotas===n" class="rounded-lg px-3 py-1 border">{{ n }} cuotas</button>}</div>
          }
        </div>
        <button type="submit" [disabled]="loading()" class="w-full rounded-lg bg-primary py-3 text-primary-foreground font-semibold disabled:opacity-50">
          {{ loading() ? 'Creando...' : 'Crear alumno y enviar accesos' }}
        </button>
      </form>

      @if (showSuccess()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div class="rounded-xl border bg-card p-8 max-w-md w-full mx-4">
            <h3 class="text-xl font-bold text-success mb-4">¡{{ createdName() }} creado con éxito!</h3>
            <p class="text-sm text-muted-foreground mb-4">Credenciales: {{ createdEmail() }} / {{ createdPassword() }}</p>
            <div class="flex gap-3">
              <button (click)="reset()" class="flex-1 rounded-lg border py-2">Agregar otro</button>
              <a routerLink="/estudiantes" class="flex-1 rounded-lg bg-primary py-2 text-primary-foreground text-center">Ver en CRM</a>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class NuevoAlumnoComponent {
  cuotasOpts = [2, 3, 6, 12];
  nombre = '';
  apellido = '';
  email = '';
  telefono = '';
  programa = '';
  tipoPago = 'unico';
  numCuotas = 3;
  loading = signal(false);
  showSuccess = signal(false);
  createdName = signal('');
  createdEmail = signal('');
  createdPassword = signal('');

  constructor(private academy: AcademyDataService, public tenant: TenantService) {
    const progs = this.tenant.programas();
    if (progs.length && !this.programa) this.programa = progs[0].nombre;
  }

  onSubmit(): void {
    this.loading.set(true);
    setTimeout(() => {
      const { alumno, password } = this.academy.createNewAlumno({
        nombre: this.nombre || 'Nuevo',
        apellido: this.apellido || 'Alumno',
        email: this.email || `alumno${Date.now()}@demo.com`,
        telefono: this.telefono,
        programa: this.programa,
        tipoPago: this.tipoPago,
        numCuotas: this.numCuotas,
      });
      this.createdName.set(alumno.nombre);
      this.createdEmail.set(alumno.email);
      this.createdPassword.set(password);
      this.showSuccess.set(true);
      this.loading.set(false);
    }, 1500);
  }

  reset(): void {
    this.showSuccess.set(false);
  }
}

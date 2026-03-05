import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AcademyDataService } from '../../core/services/academy-data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10"></div>
      <div class="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:48px_48px]"></div>
      <div class="relative z-10 w-full max-w-[440px]">
        <div class="flex items-center justify-center gap-3 mb-10">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/></svg>
          </div>
          <span class="text-2xl font-bold text-foreground">AcademyOS</span>
        </div>

        <div class="rounded-xl border border-border bg-card p-6 shadow-xl">
          <h1 class="text-xl font-bold">Bienvenido de vuelta</h1>
          <p class="text-sm text-muted-foreground mt-1 mb-6">Iniciá sesión para acceder a tu plataforma</p>

          @if (error) {
            <div class="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              Credenciales incorrectas. Intentá de nuevo.
            </div>
          }

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-muted-foreground mb-2">Correo electrónico</label>
              <input type="email" [(ngModel)]="email" name="email" placeholder="tu@correo.com"
                class="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-foreground">
            </div>
            <div>
              <label class="block text-sm font-medium text-muted-foreground mb-2">Contraseña</label>
              <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••"
                class="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-foreground">
            </div>
            <button type="submit" class="w-full rounded-lg bg-primary py-3 text-primary-foreground font-semibold hover:bg-primary/90">
              Ingresar al sistema
            </button>
          </form>

          <div class="relative my-6">
            <div class="absolute inset-0 flex items-center"><span class="w-full border-t border-border"></span></div>
            <div class="relative flex justify-center text-xs uppercase"><span class="bg-card px-2 text-muted-foreground">Credenciales de demostración</span></div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <button type="button" (click)="fillCredentials('mentor@academia.com', 'mentor123')"
              class="flex flex-col gap-2 rounded-lg border p-3 text-left border-border hover:border-primary/40 hover:bg-primary/5">
              <span class="text-xs font-semibold uppercase text-primary">Mentor</span>
              <div class="text-xs text-muted-foreground">
                <p class="font-medium text-foreground">mentor&#64;academia.com</p>
                <p>Contraseña: mentor123</p>
              </div>
            </button>
            <button type="button" (click)="fillCredentials('alumno@academia.com', 'alumno123')"
              class="flex flex-col gap-2 rounded-lg border p-3 text-left border-border hover:border-success/40 hover:bg-success/5">
              <span class="text-xs font-semibold uppercase text-success">Alumno demo</span>
              <div class="text-xs text-muted-foreground">
                <p class="font-medium text-foreground">alumno&#64;academia.com</p>
                <p>Contraseña: alumno123</p>
              </div>
            </button>
          </div>

          @if (dynamicCreds.length > 0) {
            <div class="mt-4 space-y-2">
              <p class="text-xs font-semibold uppercase text-success">Alumnos creados en esta sesión</p>
              @for (d of dynamicCreds; track d.email) {
                <button type="button" (click)="fillCredentials(d.email, d.password)"
                  class="flex flex-col gap-1 rounded-lg border border-success/30 bg-success/5 p-3 text-left text-xs w-full">
                  <span class="font-medium text-foreground">{{ d.nombre }}</span>
                  <span class="text-muted-foreground">{{ d.email }} · {{ d.password }}</span>
                </button>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  error = false;
  dynamicCreds: { email: string; password: string; nombre: string }[] = [];

  constructor(
    private auth: AuthService,
    private academy: AcademyDataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate([this.auth.user()?.tipo === 'mentor' ? '/dashboard' : '/portal']);
    }
    this.dynamicCreds = this.academy.getDynamicStudents();
  }

  fillCredentials(e: string, p: string): void {
    this.email = e;
    this.password = p;
    this.error = false;
  }

  onSubmit(): void {
    this.error = false;
    const user = this.auth.login(this.email, this.password);
    if (!user) {
      this.error = true;
      this.password = '';
    }
  }
}

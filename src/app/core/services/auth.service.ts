import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import type { AuthUser } from '../models/academy.models';
import { AcademyDataService } from './academy-data.service';
import { TenantService } from './tenant.service';

const STORAGE_KEY = 'academyUser';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSignal = signal<AuthUser | null>(this.loadUser());

  user = this.userSignal.asReadonly();
  isMentor = computed(() => this.userSignal()?.tipo === 'mentor');
  isAlumno = computed(() => this.userSignal()?.tipo === 'alumno');
  isLoggedIn = computed(() => !!this.userSignal());
  isOwner = computed(() => this.userSignal()?.role === 'owner');

  constructor(
    private router: Router,
    private academy: AcademyDataService,
    private tenant: TenantService
  ) {}

  private loadUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  login(email: string, password: string): AuthUser | null {
    const usuarios: AuthUser[] = [
      { email: 'mentor@academia.com', password: 'mentor123', tipo: 'mentor', nombre: 'Santiago Morales', avatar: 'SM', tenantId: 1, role: 'owner' },
      { email: 'alumno@academia.com', password: 'alumno123', tipo: 'alumno', nombre: 'Thomas Lescano', avatar: 'TL', alumnoId: 1 },
    ];
    let user = usuarios.find((u) => u.email === email && u.password === password) as AuthUser | undefined;
    if (!user) {
      const dyn = this.academy.getDynamicStudents().find((u) => u.email === email && u.password === password);
      if (dyn) user = { ...dyn, tipo: 'alumno', password };
    }
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      this.userSignal.set(user);
      if (user.tipo === 'mentor') this.tenant.applyBranding();
      this.router.navigate([user.tipo === 'mentor' ? '/dashboard' : '/portal']);
      return user;
    }
    return null;
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }
}

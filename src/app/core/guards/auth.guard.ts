import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }
  return true;
};

export const mentorGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }
  if (auth.user()?.tipo !== 'mentor') {
    router.navigate(['/portal']);
    return false;
  }
  return true;
};

export const ownerGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn() || auth.user()?.tipo !== 'mentor') {
    router.navigate(['/login']);
    return false;
  }
  if (auth.user()?.role !== 'owner') {
    router.navigate(['/dashboard']);
    return false;
  }
  return true;
};

export const alumnoGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }
  if (auth.user()?.tipo !== 'alumno') {
    router.navigate(['/dashboard']);
    return false;
  }
  return true;
};

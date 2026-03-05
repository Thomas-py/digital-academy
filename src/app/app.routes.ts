import { Routes } from '@angular/router';
import { mentorGuard, alumnoGuard, ownerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'portal',
    canActivate: [alumnoGuard],
    loadComponent: () => import('./layout/alumno-layout.component').then((m) => m.AlumnoLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', loadComponent: () => import('./pages/portal/portal-inicio.component').then((m) => m.PortalInicioComponent) },
      { path: 'progreso', loadComponent: () => import('./pages/portal/portal-progreso.component').then((m) => m.PortalProgresoComponent) },
      { path: 'entregables', loadComponent: () => import('./pages/portal/portal-entregables.component').then((m) => m.PortalEntregablesComponent) },
      { path: 'clases', loadComponent: () => import('./pages/portal/portal-clases.component').then((m) => m.PortalClasesComponent) },
      { path: 'tareas', loadComponent: () => import('./pages/portal/portal-tareas.component').then((m) => m.PortalTareasComponent) },
      { path: 'clase/:id', loadComponent: () => import('./pages/portal/leccion-detalle.component').then((m) => m.LeccionDetalleComponent) },
      { path: 'agendar', loadComponent: () => import('./pages/portal/portal-agendar.component').then((m) => m.PortalAgendarComponent) },
      { path: 'calendario', loadComponent: () => import('./pages/portal/portal-calendario.component').then((m) => m.PortalCalendarioComponent) },
      { path: 'comunidad', loadComponent: () => import('./pages/portal/portal-comunidad.component').then((m) => m.PortalComunidadComponent) },
      { path: 'mensajes', loadComponent: () => import('./pages/portal/portal-mensajes.component').then((m) => m.PortalMensajesComponent) },
    ],
  },
  {
    path: '',
    canActivate: [mentorGuard],
    loadComponent: () => import('./layout/mentor-layout.component').then((m) => m.MentorLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'mensajes',
        loadComponent: () => import('./pages/mensajes/mensajes.component').then((m) => m.MensajesComponent),
      },
      {
        path: 'estudiantes',
        loadComponent: () => import('./pages/estudiantes/crm-alumnos.component').then((m) => m.CrmAlumnosComponent),
      },
      {
        path: 'estudiantes/nuevo',
        loadComponent: () => import('./pages/estudiantes/nuevo-alumno.component').then((m) => m.NuevoAlumnoComponent),
      },
      {
        path: 'estudiantes/:id',
        loadComponent: () => import('./pages/estudiantes/perfil-alumno.component').then((m) => m.PerfilAlumnoComponent),
      },
      {
        path: 'centro-control',
        loadComponent: () => import('./pages/centro-control/centro-control.component').then((m) => m.CentroControlComponent),
      },
      {
        path: 'tareas',
        loadComponent: () => import('./pages/tareas/asignar-tareas.component').then((m) => m.AsignarTareasComponent),
      },
      {
        path: 'documentos',
        loadComponent: () => import('./pages/documentos/documentos.component').then((m) => m.DocumentosComponent),
      },
      {
        path: 'progreso',
        loadComponent: () => import('./pages/progreso/progreso.component').then((m) => m.ProgresoComponent),
      },
      {
        path: 'comunidad',
        loadComponent: () => import('./pages/comunidad/comunidad.component').then((m) => m.ComunidadComponent),
      },
      {
        path: 'clase',
        loadComponent: () => import('./pages/clase/clase.component').then((m) => m.ClaseComponent),
      },
      {
        path: 'clase/:id',
        loadComponent: () => import('./pages/clase/mentor-leccion-visor.component').then((m) => m.MentorLeccionVisorComponent),
      },
      {
        path: 'calendario',
        loadComponent: () => import('./pages/eventos/eventos.component').then((m) => m.EventosComponent),
      },
      {
        path: 'admin',
        canActivate: [ownerGuard],
        loadComponent: () => import('./pages/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'admin/programas',
        canActivate: [ownerGuard],
        loadComponent: () => import('./pages/admin/programas.component').then((m) => m.ProgramasComponent),
      },
      {
        path: 'admin/equipo',
        canActivate: [ownerGuard],
        loadComponent: () => import('./pages/admin/equipo.component').then((m) => m.EquipoComponent),
      },
      {
        path: 'admin/branding',
        canActivate: [ownerGuard],
        loadComponent: () => import('./pages/admin/branding.component').then((m) => m.BrandingComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];

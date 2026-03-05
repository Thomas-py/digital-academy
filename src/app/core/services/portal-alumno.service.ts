import { Injectable, signal, computed } from '@angular/core';
import type { Alumno, Logro, ClaseGrabada } from '../models/academy.models';
import { AcademyDataService } from './academy-data.service';

@Injectable({ providedIn: 'root' })
export class PortalAlumnoService {
  constructor(private academy: AcademyDataService) {}
  alumno = signal<Alumno | undefined>(undefined);

  setAlumno(a: Alumno | undefined): void {
    this.alumno.set(a);
  }
  /** Mentor tiene Calendly activo para que el alumno agende (se activa por acuerdo en mensajes) */
  calendlyActivado = signal(false);
  calendlyUrl = signal('https://calendly.com/ejemplo-mentor/30min');

  /** URL del iframe de Google Calendar (desde Configuración → Integrar calendario) */
  googleCalendarEmbedUrl = signal('');

  logros = signal<Logro[]>([
    { id: 1, modulo: 1, nombre: '¡Bienvenido!', descripcion: 'Completaste el módulo de bienvenida', icono: '👋', desbloqueado: true },
    { id: 2, modulo: 2, nombre: 'Nicho definido', descripcion: 'Completaste el módulo de nicho', icono: '🎯', desbloqueado: true },
    { id: 3, modulo: 3, nombre: 'Propuesta de valor', descripcion: 'Definiste tu propuesta única', icono: '💎', desbloqueado: true },
    { id: 4, modulo: 4, nombre: 'Oferta irresistible', descripcion: 'Creaste tu oferta', icono: '🚀', desbloqueado: false },
    { id: 5, modulo: 5, nombre: 'Lanzamiento', descripcion: 'Dominaste el lanzamiento', icono: '📣', desbloqueado: false },
    { id: 6, modulo: 6, nombre: 'Ventas', descripcion: 'Completaste el módulo de ventas', icono: '🤝', desbloqueado: false },
    { id: 7, modulo: 7, nombre: 'Sistemas', descripcion: 'Automatizaste procesos', icono: '⚙️', desbloqueado: false },
    { id: 8, modulo: 8, nombre: 'Escala', descripcion: '¡Completaste el programa!', icono: '🏆', desbloqueado: false },
  ]);

  clases = signal<ClaseGrabada[]>([
    { id: 1, titulo: 'Introducción al programa', modulo: 'Módulo 1', duracion: '25 min', url: '#', descripcion: 'Conocé la estructura y cómo aprovecharlo al máximo' },
    { id: 2, titulo: 'Definición de nicho', modulo: 'Módulo 2', duracion: '35 min', url: '#', descripcion: 'Cómo encontrar tu nicho específico y rentable' },
    { id: 3, titulo: 'Propuesta de valor única', modulo: 'Módulo 3', duracion: '40 min', url: '#', descripcion: 'Creá una propuesta que convierta' },
    { id: 4, titulo: 'Armando tu oferta', modulo: 'Módulo 4', duracion: '45 min', url: '#', descripcion: 'Estructura de precios y ofertas' },
  ]);

  // Eventos leídos desde AcademyDataService (fuente compartida con mentor)
  eventos = computed(() => this.academy.eventos());

  activarCalendly(): void {
    this.calendlyActivado.set(true);
  }

  desactivarCalendly(): void {
    this.calendlyActivado.set(false);
  }

  toggleRecordatorio(eventoId: number): void {
    this.academy.toggleRecordatorio(eventoId);
  }
}

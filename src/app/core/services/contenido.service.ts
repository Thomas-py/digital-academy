import { Injectable, signal, computed } from '@angular/core';
import type { SemanaPrograma, Leccion, ProgresoLeccion, AccesoManual, RecursoLeccion, ComentarioLeccion, RespuestaComentario } from '../models/academy.models';

@Injectable({ providedIn: 'root' })
export class ContenidoService {

  // ─── SEMANAS ──────────────────────────────────────────────────────────────

  semanas = signal<SemanaPrograma[]>([
    { id: 1, numero: 1, titulo: 'Semana 1: Bienvenida',           descripcion: 'Conocé la plataforma y el programa completo.',          publicado: true,  orden: 1 },
    { id: 2, numero: 2, titulo: 'Semana 2: Nicho',                descripcion: 'Definí tu segmento de mercado específico.',             publicado: true,  orden: 2 },
    { id: 3, numero: 3, titulo: 'Semana 3: Propuesta de Valor',   descripcion: 'Creá una propuesta única e irresistible.',              publicado: true,  orden: 3 },
    { id: 4, numero: 4, titulo: 'Semana 4: Oferta Irresistible',  descripcion: 'Armá tu oferta y su estructura de precios.',            publicado: true,  orden: 4 },
    { id: 5, numero: 5, titulo: 'Semana 5: Lanzamiento',          descripcion: 'Estrategia y ejecución de tu primer lanzamiento.',      publicado: true,  orden: 5 },
    { id: 6, numero: 6, titulo: 'Semana 6: Ventas',               descripcion: 'Técnicas de conversación y cierre de ventas.',          publicado: true,  orden: 6 },
    { id: 7, numero: 7, titulo: 'Semana 7: Sistemas',             descripcion: 'Automatizá y sistematizá tu negocio.',                  publicado: true,  orden: 7 },
    { id: 8, numero: 8, titulo: 'Semana 8: Escala',               descripcion: 'Estrategias para escalar y crecer de forma sostenida.', publicado: true,  orden: 8 },
  ]);

  semanasPublicadas = computed(() =>
    [...this.semanas()].filter((s) => s.publicado).sort((a, b) => a.orden - b.orden)
  );

  addSemana(data: Omit<SemanaPrograma, 'id' | 'orden'>): SemanaPrograma {
    const maxId = Math.max(0, ...this.semanas().map((s) => s.id));
    const maxOrden = Math.max(0, ...this.semanas().map((s) => s.orden));
    const nueva: SemanaPrograma = { ...data, id: maxId + 1, orden: maxOrden + 1 };
    this.semanas.update((list) => [...list, nueva]);
    return nueva;
  }

  updateSemana(id: number, data: Partial<Omit<SemanaPrograma, 'id'>>): void {
    this.semanas.update((list) => list.map((s) => (s.id === id ? { ...s, ...data } : s)));
  }

  removeSemana(id: number): void {
    this.semanas.update((list) => list.filter((s) => s.id !== id));
    // Eliminar lecciones huérfanas
    const semana = this.semanas().find((s) => s.id === id);
    if (semana) {
      this.lecciones.update((list) => list.filter((l) => l.semanaNumero !== semana.numero));
    }
  }

  // ─── LECCIONES ────────────────────────────────────────────────────────────

  lecciones = signal<Leccion[]>([
    { id: 1,  semanaNumero: 1, titulo: 'Introducción al programa',       tipo: 'video',     url: 'https://www.youtube.com/watch?v=m050SJzXzO4', duracion: '12 min', descripcion: 'Conocé la estructura y cómo aprovecharlo al máximo.', publicado: true,  orden: 1 },
    { id: 2,  semanaNumero: 1, titulo: 'Cómo usar la plataforma',        tipo: 'video',     url: 'https://www.youtube.com/watch?v=m050SJzXzO4', duracion: '8 min',  descripcion: 'Tour completo de las funciones disponibles.',         publicado: true,  orden: 2 },
    { id: 3,  semanaNumero: 2, titulo: 'Ejercicio: Definir tu nicho',    tipo: 'ejercicio', url: 'https://docs.google.com', duracion: '',    descripcion: 'Completá la plantilla de definición de nicho.',      publicado: true,  orden: 1 },
    { id: 4,  semanaNumero: 2, titulo: 'Avatar de cliente ideal',        tipo: 'video',     url: 'https://youtube.com', duracion: '18 min', descripcion: 'Cómo construir el perfil de tu cliente perfecto.',    publicado: true,  orden: 2 },
    { id: 5,  semanaNumero: 3, titulo: 'Propuesta de valor única',       tipo: 'video',     url: 'https://youtube.com', duracion: '22 min', descripcion: 'Creá una propuesta que convierta.',                  publicado: false, orden: 1 },
    { id: 6,  semanaNumero: 3, titulo: 'Plantilla elevator pitch',       tipo: 'documento', url: 'https://docs.google.com', duracion: '',    descripcion: 'Presentación de 60 segundos impactante.',            publicado: false, orden: 2 },
  ]);

  leccionesPublicadas = computed(() =>
    [...this.lecciones()].filter((l) => l.publicado).sort((a, b) => a.orden - b.orden)
  );

  getLeccionesDeSemana(semanaNumero: number) {
    return computed(() =>
      [...this.lecciones()]
        .filter((l) => l.semanaNumero === semanaNumero)
        .sort((a, b) => a.orden - b.orden)
    );
  }

  getLeccionesPublicasDeSemana(semanaNumero: number) {
    return computed(() =>
      [...this.lecciones()]
        .filter((l) => l.semanaNumero === semanaNumero && l.publicado)
        .sort((a, b) => a.orden - b.orden)
    );
  }

  addLeccion(data: Omit<Leccion, 'id' | 'orden'>): Leccion {
    const maxId = Math.max(0, ...this.lecciones().map((l) => l.id));
    const maxOrden = Math.max(0, ...this.lecciones().filter((l) => l.semanaNumero === data.semanaNumero).map((l) => l.orden));
    const nueva: Leccion = { ...data, id: maxId + 1, orden: maxOrden + 1 };
    this.lecciones.update((list) => [...list, nueva]);
    return nueva;
  }

  updateLeccion(id: number, data: Partial<Omit<Leccion, 'id'>>): void {
    this.lecciones.update((list) => list.map((l) => (l.id === id ? { ...l, ...data } : l)));
  }

  removeLeccion(id: number): void {
    this.lecciones.update((list) => list.filter((l) => l.id !== id));
    this.progreso.update((list) => list.filter((p) => p.leccionId !== id));
    this.recursos.update((list) => list.filter((r) => r.leccionId !== id));
    this.comentarios.update((list) => list.filter((c) => c.leccionId !== id));
  }

  // ─── PROGRESO DEL ALUMNO ──────────────────────────────────────────────────

  progreso = signal<ProgresoLeccion[]>([]);

  marcarCompleta(alumnoId: number, leccionId: number): void {
    const existe = this.progreso().find((p) => p.alumnoId === alumnoId && p.leccionId === leccionId);
    if (existe) return;
    this.progreso.update((list) => [
      ...list,
      { alumnoId, leccionId, completado: true, fechaCompletado: new Date().toISOString() },
    ]);
  }

  desmarcarCompleta(alumnoId: number, leccionId: number): void {
    this.progreso.update((list) =>
      list.filter((p) => !(p.alumnoId === alumnoId && p.leccionId === leccionId))
    );
  }

  isCompleta(alumnoId: number, leccionId: number): boolean {
    return this.progreso().some((p) => p.alumnoId === alumnoId && p.leccionId === leccionId && p.completado);
  }

  getProgresoAlumno(alumnoId: number): { completadas: number; total: number; pct: number } {
    const total = this.leccionesPublicadas().length;
    const completadas = this.progreso().filter(
      (p) => p.alumnoId === alumnoId && p.completado && this.leccionesPublicadas().some((l) => l.id === p.leccionId)
    ).length;
    return { completadas, total, pct: total > 0 ? Math.round((completadas / total) * 100) : 0 };
  }

  // ─── ACCESO MANUAL (override del mentor) ──────────────────────────────────

  accesoManual = signal<AccesoManual[]>([]);

  desbloquearSemana(alumnoId: number, semanaNumero: number): void {
    this.accesoManual.update((list) => {
      const filtered = list.filter((a) => !(a.alumnoId === alumnoId && a.semanaNumero === semanaNumero));
      return [...filtered, { alumnoId, semanaNumero, desbloqueado: true }];
    });
  }

  bloquearSemana(alumnoId: number, semanaNumero: number): void {
    this.accesoManual.update((list) => {
      const filtered = list.filter((a) => !(a.alumnoId === alumnoId && a.semanaNumero === semanaNumero));
      return [...filtered, { alumnoId, semanaNumero, desbloqueado: false }];
    });
  }

  limpiarAccesoManual(alumnoId: number, semanaNumero: number): void {
    this.accesoManual.update((list) =>
      list.filter((a) => !(a.alumnoId === alumnoId && a.semanaNumero === semanaNumero))
    );
  }

  getAccesoManual(alumnoId: number, semanaNumero: number): AccesoManual | undefined {
    return this.accesoManual().find((a) => a.alumnoId === alumnoId && a.semanaNumero === semanaNumero);
  }

  // ─── LÓGICA DE DESBLOQUEO ─────────────────────────────────────────────────
  /**
   * Una semana está desbloqueada para un alumno si:
   * 1. Override manual del mentor = desbloqueado:true → siempre desbloqueada
   * 2. Override manual del mentor = desbloqueado:false → siempre bloqueada
   * 3. Sin override: semana 1 siempre desbloqueada
   * 4. Sin override: semanas 2+ se desbloquean cuando el alumno completó
   *    TODAS las lecciones publicadas de la semana anterior
   */
  isSemanaDesbloqueada(alumnoId: number, semanaNumero: number): boolean {
    const override = this.getAccesoManual(alumnoId, semanaNumero);
    if (override !== undefined) return override.desbloqueado;
    if (semanaNumero === 1) return true;

    // Verificar que completó todas las lecciones publicadas de la semana anterior
    const leccionesAnteriores = this.lecciones().filter(
      (l) => l.semanaNumero === semanaNumero - 1 && l.publicado
    );
    if (leccionesAnteriores.length === 0) return true; // Si no hay lecciones, desbloquear
    return leccionesAnteriores.every((l) => this.isCompleta(alumnoId, l.id));
  }

  /** Retorna el número de la semana más avanzada a la que el alumno tiene acceso */
  getSemanaActual(alumnoId: number): number {
    const semanas = [...this.semanasPublicadas()].sort((a, b) => a.numero - b.numero);
    let actual = 1;
    for (const s of semanas) {
      if (this.isSemanaDesbloqueada(alumnoId, s.numero)) {
        actual = s.numero;
      }
    }
    return actual;
  }

  /** Helper para el mentor: info completa de acceso de un alumno a todas las semanas */
  getAccesoCompleto(alumnoId: number): {
    semana: SemanaPrograma;
    desbloqueada: boolean;
    tieneOverride: boolean;
    completadas: number;
    total: number;
  }[] {
    return this.semanasPublicadas().map((s) => {
      const override = this.getAccesoManual(alumnoId, s.numero);
      const leccionesS = this.lecciones().filter((l) => l.semanaNumero === s.numero && l.publicado);
      const completadas = leccionesS.filter((l) => this.isCompleta(alumnoId, l.id)).length;
      return {
        semana: s,
        desbloqueada: this.isSemanaDesbloqueada(alumnoId, s.numero),
        tieneOverride: override !== undefined,
        completadas,
        total: leccionesS.length,
      };
    });
  }

  // ─── RECURSOS DE LECCIONES ────────────────────────────────────────────────────

  recursos = signal<RecursoLeccion[]>([
    { id: 1, leccionId: 1, nombre: 'Slides de bienvenida', url: 'https://docs.google.com', tipo: 'pdf' },
    { id: 2, leccionId: 1, nombre: 'Guía de la plataforma', url: 'https://docs.google.com', tipo: 'documento' },
  ]);

  addRecurso(leccionId: number, data: Omit<RecursoLeccion, 'id' | 'leccionId'>): RecursoLeccion {
    const maxId = Math.max(0, ...this.recursos().map((r) => r.id));
    const nuevo: RecursoLeccion = { ...data, id: maxId + 1, leccionId };
    this.recursos.update((list) => [...list, nuevo]);
    return nuevo;
  }

  removeRecurso(id: number): void {
    this.recursos.update((list) => list.filter((r) => r.id !== id));
  }

  getRecursosDeLeccion(leccionId: number): RecursoLeccion[] {
    return this.recursos().filter((r) => r.leccionId === leccionId);
  }

  // ─── COMENTARIOS DE LECCIONES ─────────────────────────────────────────────────

  comentarios = signal<ComentarioLeccion[]>([
    {
      id: 1, leccionId: 1, alumnoId: null,
      autor: 'Santiago Morales', avatar: 'SM',
      texto: '¡Bienvenidos a la primera clase! Cualquier duda la respondo acá abajo.',
      tiempo: new Date().toISOString(), esMentor: true, respuestas: [],
    },
  ]);

  addComentario(
    leccionId: number,
    alumnoId: number | null,
    autor: string,
    avatar: string,
    texto: string,
    esMentor: boolean
  ): ComentarioLeccion {
    const maxId = Math.max(0, ...this.comentarios().map((c) => c.id));
    const nuevo: ComentarioLeccion = {
      id: maxId + 1, leccionId, alumnoId, autor, avatar,
      texto, tiempo: new Date().toISOString(), esMentor, respuestas: [],
    };
    this.comentarios.update((list) => [...list, nuevo]);
    return nuevo;
  }

  addRespuesta(
    comentarioId: number,
    alumnoId: number | null,
    autor: string,
    avatar: string,
    texto: string,
    esMentor: boolean
  ): void {
    this.comentarios.update((list) =>
      list.map((c) => {
        if (c.id !== comentarioId) return c;
        const maxId = Math.max(0, ...c.respuestas.map((r) => r.id));
        const resp: RespuestaComentario = {
          id: maxId + 1, comentarioId, alumnoId, autor, avatar,
          texto, tiempo: new Date().toISOString(), esMentor,
        };
        return { ...c, respuestas: [...c.respuestas, resp] };
      })
    );
  }

  getComentariosDeLeccion(leccionId: number): ComentarioLeccion[] {
    return [...this.comentarios().filter((c) => c.leccionId === leccionId)]
      .sort((a, b) => new Date(a.tiempo).getTime() - new Date(b.tiempo).getTime());
  }
}

import { Injectable, signal } from '@angular/core';
import type {
  Alumno,
  Alerta,
  AuthUser,
  DynamicStudent,
  Notificacion,
  Documento,
  Tarea,
  EventoCalendario,
} from '../models/academy.models';

@Injectable({ providedIn: 'root' })
export class AcademyDataService {
  readonly config = {
    nombre: 'Lanzamiento Digital Pro',
    mentor: {
      nombre: 'Santiago Morales',
      email: 'mentor@academia.com',
      avatar: 'SM',
    },
  };

  readonly alertas: Alerta[] = [
    {
      tipo: 'danger',
      icono: 'triangle-exclamation',
      mensaje: 'Carlos Mendez tiene una cuota de <strong>$500 atrasada</strong>.',
      tiempo: 'hace 5 días',
      accion: 'Contactar',
      alumnoId: 3,
    },
    {
      tipo: 'warning',
      icono: 'file-signature',
      mensaje: '<strong>María García</strong> no ha firmado el contrato aún.',
      tiempo: 'hace 2 días',
      accion: 'Ver perfil',
      alumnoId: 2,
    },
    {
      tipo: 'success',
      icono: 'paperclip',
      mensaje: '<strong>Thomas Lescano</strong> envió el entregable del Módulo 2.',
      tiempo: 'hace 3 horas',
      accion: 'Revisar',
      alumnoId: 1,
    },
    {
      tipo: 'info',
      icono: 'calendar-check',
      mensaje: '<strong>Ana Rodríguez</strong> agendó su Clarity Session para mañana.',
      tiempo: 'hace 1 hora',
      accion: 'Ver agenda',
      alumnoId: 4,
    },
  ];

  alumnos: Alumno[] = [
    this.createAlumno1(),
    this.createAlumno2(),
    this.createAlumno3(),
    this.createAlumno4(),
  ];

  // ─── Eventos del calendario (compartidos mentor ↔ alumno) ───────────────────
  eventos = signal<EventoCalendario[]>([
    { id: 1, titulo: 'Live grupal Q&A', fecha: '2026-03-15T18:00:00', tipo: 'llamada_grupal', descripcion: 'Resolución de dudas en vivo', recordatorioActivo: true },
    { id: 2, titulo: 'Workshop presencial', fecha: '2026-03-22T10:00:00', tipo: 'presencial', descripcion: 'Sede Buenos Aires', recordatorioActivo: false },
    { id: 3, titulo: 'Clase en vivo Módulo 4', fecha: '2026-03-18T19:00:00', tipo: 'clase_vivo', recordatorioActivo: true },
  ]);

  addEvento(e: Omit<EventoCalendario, 'id' | 'recordatorioActivo'>): EventoCalendario {
    const maxId = Math.max(0, ...this.eventos().map((x) => x.id));
    const nuevo: EventoCalendario = { ...e, id: maxId + 1, recordatorioActivo: false };
    this.eventos.update((list) => [...list, nuevo]);
    return nuevo;
  }

  updateEvento(id: number, data: Partial<Omit<EventoCalendario, 'id'>>): void {
    this.eventos.update((list) =>
      list.map((e) => (e.id === id ? { ...e, ...data } : e))
    );
  }

  removeEvento(id: number): void {
    this.eventos.update((list) => list.filter((e) => e.id !== id));
  }

  toggleRecordatorio(eventoId: number): void {
    this.eventos.update((list) =>
      list.map((e) => (e.id === eventoId ? { ...e, recordatorioActivo: !e.recordatorioActivo } : e))
    );
  }
  // ─────────────────────────────────────────────────────────────────────────────

  documentos: Documento[] = [
    { id: 1, nombre: 'Contrato de inscripción', descripcion: 'Firmar antes de comenzar', url: '#', modulo: 'Onboarding', tipo: 'contrato' },
    { id: 2, nombre: 'Plantilla de nicho', descripcion: 'Ejercicio Módulo 1', url: '#', modulo: 'Módulo 1', tipo: 'plantilla' },
    { id: 3, nombre: 'Guía de avatar de cliente', descripcion: 'Completar para Módulo 2', url: '#', modulo: 'Módulo 2', tipo: 'guia' },
  ];

  getAlumno(id: number | string): Alumno | undefined {
    const numId = typeof id === 'string' ? parseInt(id, 10) : id;
    return this.alumnos.find((a) => a.id === numId);
  }

  addDocumento(d: Omit<Documento, 'id'>): Documento {
    const maxId = Math.max(0, ...this.documentos.map((x) => x.id));
    const nuevo = { ...d, id: maxId + 1 };
    this.documentos.push(nuevo);
    return nuevo;
  }

  removeDocumento(id: number): void {
    this.documentos = this.documentos.filter((x) => x.id !== id);
  }

  updateTareaFeedback(alumnoId: number, tareaId: number, data: { feedback?: string; aiResumen?: string; revisado?: boolean; estado?: 'pendiente' | 'revisado' | 'aprobada' }): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    const t = a.tareas.find((x) => x.id === tareaId);
    if (t) Object.assign(t, data);
  }

  addProximoPaso(alumnoId: number, paso: { tarea: string; descripcion?: string; modulo?: string; urgencia?: 'urgente' | 'alta' | 'normal'; link?: string }): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    const maxId = Math.max(0, ...a.proximosPasos.map((p) => p.id));
    a.proximosPasos.push({
      id: maxId + 1,
      tarea: paso.tarea,
      descripcion: paso.descripcion,
      modulo: paso.modulo ?? a.moduloActual,
      urgencia: paso.urgencia ?? 'normal',
      link: paso.link?.trim() || undefined,
      completado: false,
    });
  }

  removeProximoPaso(alumnoId: number, pasoId: number): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    a.proximosPasos = a.proximosPasos.filter((p) => p.id !== pasoId);
  }

  toggleProximoPaso(alumnoId: number, pasoId: number): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    const p = a.proximosPasos.find((x) => x.id === pasoId);
    if (p) p.completado = !p.completado;
  }

  addTareaEntrega(alumnoId: number, tareaId: number, link: string, nota?: string): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    const t = a.tareas.find((x) => x.id === tareaId);
    if (t) { t.link = link; t.notaEntrega = nota?.trim() || undefined; t.estado = 'pendiente'; t.revisado = false; }
  }

  addTarea(alumnoId: number, data: { modulo: string; titulo: string; instrucciones?: string; criterios?: string[] }): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    const maxId = Math.max(0, ...a.tareas.map((t) => t.id));
    a.tareas.push({
      id: maxId + 1,
      modulo: data.modulo,
      titulo: data.titulo,
      instrucciones: data.instrucciones,
      criterios: data.criterios?.length ? data.criterios : undefined,
      link: '',
      revisado: false,
      fecha: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }),
      estado: undefined,
    });
  }

  removeTarea(alumnoId: number, tareaId: number): void {
    const a = this.getAlumno(alumnoId);
    if (!a) return;
    a.tareas = a.tareas.filter((t) => t.id !== tareaId);
  }

  getLTV(): number {
    const total = this.alumnos.reduce((s, a) => s + a.pagos.totalPagado, 0);
    return this.alumnos.length ? Math.round(total / this.alumnos.length) : 0;
  }

  getTotalVentas(fechaInicio?: Date, fechaFin?: Date): number {
    if (!fechaInicio && !fechaFin) return this.alumnos.reduce((s, a) => s + a.pagos.totalPagado, 0);
    return this.alumnos.reduce((s, a) => {
      const ingresoDate = this.parseIngresoDate(a.ingreso);
      if (ingresoDate && fechaInicio && ingresoDate < fechaInicio) return s;
      if (ingresoDate && fechaFin && ingresoDate > fechaFin) return s;
      return s + a.pagos.totalPagado;
    }, 0);
  }

  private parseIngresoDate(ingreso: string): Date | null {
    const m = ingreso.match(/(\d{1,2})\s+(\w+)\s+(\d{4})/);
    if (!m) return null;
    const meses: Record<string, number> = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };
    const mes = meses[m[2].toLowerCase().slice(0, 3)];
    if (mes === undefined) return null;
    return new Date(parseInt(m[3], 10), mes, parseInt(m[1], 10));
  }

  getChurnRate(): number {
    const abandonaron = this.alumnos.filter((a) => a.pagos.estado === 'Atrasado' || this.esAbandono(a)).length;
    return this.alumnos.length ? Math.round((abandonaron / this.alumnos.length) * 100) : 0;
  }

  private esAbandono(a: Alumno): boolean {
    if (a.lastActivity) {
      const d = new Date(a.lastActivity);
      const dias = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
      return dias > 30;
    }
    return false;
  }

  getTopEngagement(limit = 5): Alumno[] {
    return [...this.alumnos]
      .filter((a) => (a.engagementScore ?? 0) > 0)
      .sort((x, y) => (y.engagementScore ?? 0) - (x.engagementScore ?? 0))
      .slice(0, limit);
  }

  getOnboardingPct(a: Alumno): number {
    const vals = Object.values(a.onboarding);
    return Math.round((vals.filter(Boolean).length / vals.length) * 100);
  }

  getDynamicStudents(): DynamicStudent[] {
    return JSON.parse(localStorage.getItem('dynamicStudents') || '[]');
  }

  private saveDynamicStudent(data: DynamicStudent): void {
    const list = this.getDynamicStudents();
    list.push(data);
    localStorage.setItem('dynamicStudents', JSON.stringify(list));
  }

  createNewAlumno(params: {
    nombre: string;
    apellido: string;
    email: string;
    telefono: string;
    programa: string;
    tipoPago: string;
    numCuotas: number;
  }): { alumno: Alumno; password: string } {
    const password = this.generatePassword();
    const maxId = Math.max(...this.alumnos.map((a) => a.id), 10);
    const initials = (params.nombre[0] + (params.apellido[0] || '')).toUpperCase();
    const colores = ['#6366f1', '#8b5cf6', '#22d3ee', '#10b981', '#f59e0b', '#ec4899'];
    const color = colores[Math.floor(Math.random() * colores.length)];
    const hoy = new Date().toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const proximoPago =
      params.tipoPago === 'unico'
        ? null
        : (() => {
            const d = new Date();
            d.setMonth(d.getMonth() + 1);
            return d.toLocaleDateString('es-AR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
          })();

    const alumno: Alumno = {
      id: maxId + 1,
      nombre: `${params.nombre} ${params.apellido}`.trim(),
      email: params.email,
      telefono: params.telefono,
      avatar: initials,
      color,
      ingreso: hoy,
      programa: params.programa || 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 1: Bienvenida',
      semanaActual: 1,
      totalSemanas: 8,
      pagos: {
        tipo: params.tipoPago === 'unico' ? 'Pago único' : `${params.numCuotas} cuotas`,
        montoCuota: params.tipoPago === 'unico' ? 3000 : Math.round(3000 / params.numCuotas),
        totalPagado: params.tipoPago === 'unico' ? 3000 : Math.round(3000 / params.numCuotas),
        totalPrograma: 3000,
        cuotaActual: 1,
        totalCuotas: params.tipoPago === 'unico' ? 1 : params.numCuotas,
        proximoPago,
        estado: 'Al día',
      },
      onboarding: {
        usuarioCreado: true,
        contratoFirmado: false,
        llamadaAgendada: false,
        materialInicial: false,
      },
      tareas: [],
      proximosPasos: [
        { id: 1, tarea: 'Firmar contrato digital', completado: false },
        { id: 2, tarea: 'Ver módulo de bienvenida', completado: false },
        { id: 3, tarea: 'Agendar Clarity Session', completado: false },
      ],
      notas: 'Alumno creado manualmente. Pendiente de firma de contrato.',
    };

    this.alumnos.push(alumno);
    this.saveDynamicStudent({
      email: params.email,
      password,
      nombre: alumno.nombre,
      avatar: initials,
      alumnoId: alumno.id,
    });
    return { alumno, password };
  }

  getNotificaciones(a: Alumno): Notificacion[] {
    const n: Notificacion[] = [];
    if (!a.onboarding.contratoFirmado)
      n.push({
        tipo: 'warning',
        icono: 'file-signature',
        mensaje: 'Tenés un contrato pendiente de firma digital',
        sub: 'Necesario para activar el acceso completo',
        tiempo: 'Urgente',
        leida: false,
      });
    if (!a.onboarding.llamadaAgendada)
      n.push({
        tipo: 'info',
        icono: 'calendar-plus',
        mensaje: 'Tu Clarity Session aún no está agendada',
        sub: 'Es obligatoria para avanzar al Módulo 4',
        tiempo: 'Pendiente',
        leida: false,
      });
    if (a.pagos.estado === 'Atrasado')
      n.push({
        tipo: 'danger',
        icono: 'credit-card',
        mensaje: `Cuota atrasada por $${a.pagos.montoCuota}`,
        sub: 'Regularizá para mantener el acceso',
        tiempo: 'Urgente',
        leida: false,
      });
    a.tareas
      .filter((t) => t.revisado)
      .forEach((t) =>
        n.push({
          tipo: 'success',
          icono: 'circle-check',
          mensaje: `Tu mentor revisó: "${t.modulo.split(':')[0]}"`,
          sub: 'Revisá el feedback en tus entregables',
          tiempo: t.fecha,
          leida: true,
        })
      );
    if (a.pagos.proximoPago)
      n.push({
        tipo: 'neutral',
        icono: 'calendar',
        mensaje: `Próxima cuota: $${a.pagos.montoCuota} el ${a.pagos.proximoPago}`,
        sub: 'Recordatorio de pago',
        tiempo: 'Recordatorio',
        leida: true,
      });
    return n;
  }

  getAIResponse(message: string): string {
    const chatResponses: { keywords: string[]; response: string }[] = [
      {
        keywords: ['plantilla', 'template', 'contenido', 'recurso'],
        response:
          'La plantilla de contenido la encontrás en el Módulo 2, sección \'Recursos\'. ¿Necesitás que te reenvíe el link directo?',
      },
      {
        keywords: ['agendar', 'llamada', 'sesión', 'clarity', 'mentor'],
        response:
          "Para agendar tu Clarity Session, hacé clic en 'Agendar Sesión' en tu panel. Disponibilidad: Lunes a Viernes, 10:00 a 18:00 hs.",
      },
      {
        keywords: ['pago', 'cuota', 'factura', 'cobro'],
        response:
          'Podés revisar tu estado de pagos en la sección \'Mis Pagos\' de tu perfil. Escribí a soporte@academia.com para consultas.',
      },
      {
        keywords: ['resumen', 'resumir', 'summary'],
        response:
          'El alumno ha demostrado comprensión del concepto. Puntos fuertes: claridad en la definición de nicho, buena investigación de referentes. Sugerencia: profundizar en la propuesta de valor única para diferenciación.',
      },
      {
        keywords: ['ejercicio', 'tarea', 'entregable', 'drive', 'enviar'],
        response:
          'Para entregar, copiá el link de tu Google Drive en la sección \'Mis Entregables\'. Tu mentor lo revisará en 48 hs hábiles.',
      },
      {
        keywords: ['hola', 'buenas', 'hey', 'buenos'],
        response:
          '¡Hola! Soy el asistente de Lanzamiento Digital Pro. ¿En qué te puedo ayudar hoy?',
      },
    ];
    const msg = message.toLowerCase();
    for (const item of chatResponses) {
      if (item.keywords.some((k) => msg.includes(k))) return item.response;
    }
    return 'Entendido. Esa consulta la escalo con el equipo del mentor para que te den una respuesta personalizada.';
  }

  private generatePassword(): string {
    const prefijos = ['Launch', 'Digital', 'Acad', 'Elite', 'Start'];
    const prefijo = prefijos[Math.floor(Math.random() * prefijos.length)];
    const num = Math.floor(Math.random() * 9000) + 1000;
    return `${prefijo}${num}!`;
  }

  private createAlumno1(): Alumno {
    return {
      id: 1,
      nombre: 'Thomas Lescano',
      email: 'alumno@academia.com',
      telefono: '+54 9 11 1234-5678',
      avatar: 'TL',
      color: '#6366f1',
      ingreso: '15 Ene 2026',
      programa: 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 3: Propuesta de Valor',
      semanaActual: 3,
      totalSemanas: 8,
      pagos: {
        tipo: '3 cuotas',
        montoCuota: 500,
        totalPagado: 1000,
        totalPrograma: 1500,
        cuotaActual: 2,
        totalCuotas: 3,
        proximoPago: '28 Feb 2026',
        estado: 'Al día',
      },
      onboarding: {
        usuarioCreado: true,
        contratoFirmado: true,
        llamadaAgendada: false,
        materialInicial: true,
      },
      tareas: [
        {
          id: 1,
          modulo: 'Módulo 1: Definición de Nicho',
          titulo: 'Ejercicio de definición de nicho',
          instrucciones: 'Completá la plantilla de definición de nicho adjunta. El objetivo es identificar tu segmento de mercado específico, sus dolores principales y por qué estás en una posición única para resolverlos. Sé lo más específico posible: "emprendedores" es demasiado amplio, "coaches de vida para mujeres mayores de 40 que quieren reinventarse profesionalmente" es un nicho.',
          criterios: [
            'Nicho específico (no genérico)',
            'Al menos 3 dolores/problemas del cliente identificados',
            'Tu posicionamiento único explicado en 2-3 oraciones',
            'Formato Google Docs con acceso de lectura activo',
          ],
          link: 'https://docs.google.com/document/ejemplo-thomas',
          revisado: true,
          fecha: '20 Ene 2026',
          documentoId: 2,
          feedback: 'Muy buen trabajo Thomas. Tu nicho está bien definido y los dolores identificados son muy precisos. Para la siguiente semana enfocate en construir el avatar sobre esta base.',
          estado: 'aprobada' as const,
        },
        {
          id: 2,
          modulo: 'Módulo 2: Avatar de Cliente Ideal',
          titulo: 'Perfil del cliente ideal (Avatar)',
          instrucciones: 'Usá la guía de avatar adjunta para construir el perfil completo de tu cliente ideal. Este ejercicio es la base de todo tu marketing y comunicación. Poné le nombre a tu avatar, describí su día a día, sus frustraciones, sus aspiraciones y qué le impide avanzar.',
          criterios: [
            'Nombre y foto representativa del avatar',
            'Datos demográficos completos (edad, ocupación, situación)',
            'Al menos 5 frustraciones / dolores específicos',
            'Al menos 3 aspiraciones / sueños',
            'Qué lo frena para lograr sus objetivos',
            'Mínimo 600 palabras de desarrollo',
          ],
          link: '#',
          revisado: false,
          fecha: '28 Ene 2026',
          documentoId: 3,
          estado: undefined,
        },
      ],
      proximosPasos: [
        { id: 1, tarea: 'Definir nicho exacto', completado: true, descripcion: 'Identificá el segmento específico.', modulo: 'Módulo 1', urgencia: 'normal' },
        { id: 2, tarea: 'Buscar 3 referentes del mercado', completado: true, descripcion: 'Investigá 3 personas o marcas.', modulo: 'Módulo 2', urgencia: 'normal' },
        { id: 3, tarea: 'Redactar propuesta de valor única', completado: false, descripcion: 'Escribí en 1-2 oraciones.', modulo: 'Módulo 3', urgencia: 'alta' },
        { id: 4, tarea: 'Agendar sesión de claridad con mentor', completado: false, descripcion: 'Llamada estratégica de 45 minutos.', modulo: 'Módulo 3', urgencia: 'urgente' },
      ],
      notas: 'Alumno muy comprometido, avanza rápido.',
      engagementScore: 92,
      lastActivity: '2026-02-28T10:30:00',
    };
  }

  private createAlumno2(): Alumno {
    return {
      id: 2,
      nombre: 'María García',
      email: 'maria@ejemplo.com',
      telefono: '+34 612 345 678',
      avatar: 'MG',
      color: '#f59e0b',
      ingreso: '20 Ene 2026',
      programa: 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 1: Bienvenida',
      semanaActual: 1,
      totalSemanas: 8,
      pagos: { tipo: 'Pago único', montoCuota: 3000, totalPagado: 3000, totalPrograma: 3000, cuotaActual: 1, totalCuotas: 1, proximoPago: null, estado: 'Al día' },
      onboarding: { usuarioCreado: true, contratoFirmado: false, llamadaAgendada: false, materialInicial: false },
      tareas: [],
      proximosPasos: [
        { id: 1, tarea: 'Firmar contrato digital', completado: false, descripcion: 'Revisá y firmá el contrato.', modulo: 'Onboarding', urgencia: 'urgente' },
        { id: 2, tarea: 'Ver módulo de bienvenida', completado: false, descripcion: 'Video introductorio.', modulo: 'Módulo 1', urgencia: 'alta' },
        { id: 3, tarea: 'Agendar llamada inicial', completado: false, descripcion: 'Llamada de diagnóstico.', modulo: 'Onboarding', urgencia: 'alta' },
      ],
      notas: 'Pendiente de firma de contrato.',
      engagementScore: 15,
      lastActivity: '2026-01-22T09:00:00',
    };
  }

  private createAlumno3(): Alumno {
    return {
      id: 3,
      nombre: 'Carlos Mendez',
      email: 'carlos@ejemplo.com',
      telefono: '+54 9 351 234-5678',
      avatar: 'CM',
      color: '#ef4444',
      ingreso: '10 Dic 2025',
      programa: 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 5: Estrategia de Lanzamiento',
      semanaActual: 5,
      totalSemanas: 8,
      pagos: { tipo: '3 cuotas', montoCuota: 500, totalPagado: 1000, totalPrograma: 1500, cuotaActual: 3, totalCuotas: 3, proximoPago: '25 Feb 2026', estado: 'Atrasado' },
      onboarding: { usuarioCreado: true, contratoFirmado: true, llamadaAgendada: true, materialInicial: true },
      tareas: [
        { id: 1, modulo: 'Módulo 1: Definición de Nicho', link: '#', revisado: true, fecha: '18 Dic 2025' },
        { id: 2, modulo: 'Módulo 2: Avatar de Cliente Ideal', link: '#', revisado: true, fecha: '25 Dic 2025' },
        { id: 3, modulo: 'Módulo 3: Propuesta de Valor', link: '#', revisado: true, fecha: '05 Ene 2026' },
        { id: 4, modulo: 'Módulo 4: Oferta Irresistible', link: '#', revisado: false, fecha: '28 Ene 2026' },
      ],
      proximosPasos: [
        { id: 1, tarea: 'Completar estrategia de lanzamiento', completado: false, descripcion: 'Definí la fecha.', modulo: 'Módulo 5', urgencia: 'alta' },
        { id: 2, tarea: 'Abonar cuota pendiente ($500)', completado: false, descripcion: 'Cuota atrasada.', modulo: 'Administración', urgencia: 'urgente' },
      ],
      notas: 'Cuota atrasada. Contactar con urgencia.',
      engagementScore: 75,
      lastActivity: '2026-01-15T14:00:00',
    };
  }

  private createAlumno4(): Alumno {
    return {
      id: 4,
      nombre: 'Ana Rodríguez',
      email: 'ana@ejemplo.com',
      telefono: '+54 9 11 9876-5432',
      avatar: 'AR',
      color: '#10b981',
      ingreso: '01 Feb 2026',
      programa: 'Lanzamiento Digital Pro',
      moduloActual: 'Semana 1: Bienvenida',
      semanaActual: 1,
      totalSemanas: 8,
      pagos: { tipo: 'Pago único', montoCuota: 3000, totalPagado: 3000, totalPrograma: 3000, cuotaActual: 1, totalCuotas: 1, proximoPago: null, estado: 'Al día' },
      onboarding: { usuarioCreado: true, contratoFirmado: true, llamadaAgendada: true, materialInicial: true },
      tareas: [],
      proximosPasos: [
        { id: 1, tarea: 'Ver módulo 1 completo', completado: false, descripcion: '4 videos.', modulo: 'Módulo 1', urgencia: 'alta' },
        { id: 2, tarea: 'Hacer ejercicio de nicho', completado: false, descripcion: 'Completá el ejercicio.', modulo: 'Módulo 1', urgencia: 'normal' },
      ],
      notas: 'Clarity Session agendada para mañana.',
      engagementScore: 88,
      lastActivity: '2026-02-01T16:45:00',
    };
  }
}

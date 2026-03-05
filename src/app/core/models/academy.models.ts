export interface Onboarding {
  usuarioCreado: boolean;
  contratoFirmado: boolean;
  llamadaAgendada: boolean;
  materialInicial: boolean;
}

export interface Pagos {
  tipo: string;
  montoCuota: number;
  totalPagado: number;
  totalPrograma: number;
  cuotaActual: number;
  totalCuotas: number;
  proximoPago: string | null;
  estado: 'Al día' | 'Atrasado';
}

export type TareaEstado = 'pendiente' | 'revisado' | 'aprobada';

export interface Tarea {
  id: number;
  modulo: string;
  titulo?: string;           // Nombre descriptivo de la tarea
  instrucciones?: string;    // Descripción detallada / enunciado
  criterios?: string[];      // Criterios de entrega (checklist)
  link: string;              // Link de la entrega del alumno
  notaEntrega?: string;      // Nota del alumno al enviar
  revisado: boolean;
  fecha: string;
  documentoId?: number;
  feedback?: string;
  aiResumen?: string;
  estado?: TareaEstado; // pendiente (enviada), revisado (feedback dado), aprobada (ok)
}

/** Documento del mentor para alumnos (plantillas, contratos, ejercicios) */
export interface Documento {
  id: number;
  nombre: string;
  descripcion: string;
  url: string;
  modulo: string;
  tipo: 'plantilla' | 'contrato' | 'ejercicio' | 'guia';
}

export interface ProximoPaso {
  id: number;
  tarea: string;
  descripcion?: string;
  modulo?: string;
  urgencia?: 'urgente' | 'alta' | 'normal';
  link?: string;
  completado: boolean;
}

export interface Alumno {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  avatar: string;
  color: string;
  ingreso: string;
  programa: string;
  moduloActual: string;
  semanaActual: number;
  totalSemanas: number;
  pagos: Pagos;
  onboarding: Onboarding;
  tareas: Tarea[];
  proximosPasos: ProximoPaso[];
  notas: string;
  engagementScore?: number; // 0-100, consumo de contenido
  lastActivity?: string; // ISO date
}

export interface Alerta {
  tipo: 'danger' | 'warning' | 'success' | 'info';
  icono: string;
  mensaje: string;
  tiempo: string;
  accion: string;
  alumnoId: number;
}

import type { TenantRole } from './tenant.models';

export interface AuthUser {
  email: string;
  password: string;
  tipo: 'mentor' | 'alumno';
  nombre: string;
  avatar: string;
  alumnoId?: number;
  tenantId?: number;
  role?: TenantRole; // owner | mentor | tutor | admin (solo para mentores)
}

export interface DynamicStudent {
  email: string;
  password: string;
  nombre: string;
  avatar: string;
  alumnoId: number;
}

export interface Notificacion {
  tipo: string;
  icono: string;
  mensaje: string;
  sub: string;
  tiempo: string;
  leida: boolean;
}

/** Canal de comunidad (Presentaciones, Dudas Técnicas, Resultados) */
export interface CanalPost {
  id: number;
  canalId: 'presentaciones' | 'dudas' | 'resultados';
  autor: string;
  avatar: string;
  alumnoId: number | null;
  texto: string;
  tiempo: string;
  tipo: 'alumno' | 'mentor';
}

/** Mensaje en chat directo mentor-alumno */
export interface Mensaje {
  id: number;
  ticketId: number;
  autor: 'alumno' | 'mentor';
  texto: string;
  tiempo: string; // ISO
}

/** Ticket de soporte: alumno escribe → mentor responde → mentor cierra */
export interface Ticket {
  id: number;
  alumnoId: number;
  asunto: string;
  estado: 'abierto' | 'cerrado';
  createdAt: string;
  closedAt?: string;
  mensajes: Mensaje[];
  assignedTo?: number | null;   // id del TeamMember asignado; null = grupo general
  categoria?: 'consulta' | 'tecnico' | 'contenido' | 'otro';
  prioridad?: 'normal' | 'alta';
}

/** Logro gamificado al completar módulos */
export interface Logro {
  id: number;
  modulo: number;
  nombre: string;
  descripcion: string;
  icono: string;
  desbloqueado: boolean;
}

/** Clase grabada */
export interface ClaseGrabada {
  id: number;
  titulo: string;
  modulo: string;
  duracion: string;
  url: string;
  descripcion?: string;
}

// ─── LMS: Contenido estructurado ─────────────────────────────────────────────

/** Semana/módulo dentro de un programa */
export interface SemanaPrograma {
  id: number;
  numero: number;        // 1, 2, 3...
  titulo: string;        // "Semana 1: Bienvenida"
  descripcion?: string;
  publicado: boolean;
  orden: number;
}

/** Clase/lección dentro de una semana */
export interface Leccion {
  id: number;
  semanaNumero: number;  // a qué semana pertenece
  titulo: string;
  tipo: 'video' | 'ejercicio' | 'documento';
  url: string;           // YouTube / Vimeo / Drive link
  duracion?: string;     // "25 min"
  descripcion?: string;
  publicado: boolean;
  orden: number;
}

/** Progreso de un alumno en una lección específica */
export interface ProgresoLeccion {
  alumnoId: number;
  leccionId: number;
  completado: boolean;
  fechaCompletado?: string; // ISO
}

/** Override manual del mentor sobre el acceso a una semana */
export interface AccesoManual {
  alumnoId: number;
  semanaNumero: number;
  desbloqueado: boolean; // true = adelantado, false = bloqueado manualmente
}

/** Recurso adjunto a una lección (PDF, link, video, documento) */
export interface RecursoLeccion {
  id: number;
  leccionId: number;
  nombre: string;
  url: string;
  tipo: 'pdf' | 'link' | 'video' | 'documento';
}

/** Respuesta a un comentario de lección (1 nivel de profundidad) */
export interface RespuestaComentario {
  id: number;
  comentarioId: number;
  alumnoId: number | null; // null = mentor
  autor: string;
  avatar: string;
  texto: string;
  tiempo: string;          // ISO
  esMentor: boolean;
}

/** Comentario de un alumno o mentor en una lección */
export interface ComentarioLeccion {
  id: number;
  leccionId: number;
  alumnoId: number | null; // null = mentor
  autor: string;
  avatar: string;
  texto: string;
  tiempo: string;          // ISO
  esMentor: boolean;
  respuestas: RespuestaComentario[];
}

// ─────────────────────────────────────────────────────────────────────────────

/** Evento del calendario (eventos presenciales, llamadas grupales) */
export interface EventoCalendario {
  id: number;
  titulo: string;
  fecha: string; // ISO datetime (e.g. 2026-03-15T18:00:00)
  tipo: 'presencial' | 'llamada_grupal' | 'clase_vivo' | 'otro';
  descripcion?: string;
  recordatorioActivo?: boolean;
}

import { Injectable, signal } from '@angular/core';
import type { CanalPost, Mensaje, Ticket } from '../models/academy.models';
import { AcademyDataService } from './academy-data.service';

const CANALES = [
  { id: 'presentaciones' as const, nombre: 'Presentaciones', icono: '👋', desc: 'Presentate y conocé al resto del grupo' },
  { id: 'dudas' as const, nombre: 'Dudas Técnicas', icono: '❓', desc: 'Preguntas sobre el programa, herramientas y contenido' },
  { id: 'resultados' as const, nombre: 'Resultados', icono: '🏆', desc: 'Compartí tus logros y avances' },
];

@Injectable({ providedIn: 'root' })
export class ComunidadService {
  readonly canales = CANALES;
  posts = signal<CanalPost[]>(this.getInitialPosts());
  tickets = signal<Ticket[]>(this.getInitialTickets());
  notificaciones = signal<Array<{ id: number; tipo: string; mensaje: string; sub: string; leida: boolean; ticketId?: number; alumnoId?: number }>>([
    { id: 1, tipo: 'info', mensaje: 'Thomas Lescano abrió un ticket', sub: 'Duda sobre formato del entregable', leida: false, ticketId: 1, alumnoId: 1 },
    { id: 2, tipo: 'info', mensaje: 'María García respondió en un ticket', sub: 'No puedo acceder al Módulo 2', leida: true, ticketId: 2, alumnoId: 2 },
  ]);

  constructor(private academy: AcademyDataService) {}

  private getInitialPosts(): CanalPost[] {
    return [
      { id: 1, canalId: 'presentaciones', autor: 'Thomas Lescano', avatar: 'TL', alumnoId: 1, texto: '¡Hola! Soy Thomas, coach de negocios. Entré al programa para lanzar mi oferta de consultoría.', tiempo: 'hace 2 días', tipo: 'alumno' },
      { id: 2, canalId: 'presentaciones', autor: 'Ana Rodríguez', avatar: 'AR', alumnoId: 4, texto: 'Hola a todos 🙋‍♀️ Ana acá, vengo del mundo del diseño y quiero monetizar mi expertise.', tiempo: 'hace 1 día', tipo: 'alumno' },
      { id: 3, canalId: 'dudas', autor: 'Thomas Lescano', avatar: 'TL', alumnoId: 1, texto: '¿En qué formato preferís que enviemos el entregable del Módulo 2? ¿Google Docs o Drive?', tiempo: 'hace 5 horas', tipo: 'alumno' },
      { id: 4, canalId: 'dudas', autor: 'Santiago Morales', avatar: 'SM', alumnoId: null, texto: 'Cualquiera de los dos. Lo importante es que el link sea público para visualización.', tiempo: 'hace 3 horas', tipo: 'mentor' },
      { id: 5, canalId: 'resultados', autor: 'Carlos Mendez', avatar: 'CM', alumnoId: 3, texto: 'Primera venta cerrada luego del Módulo 4 💪 $1.200 en un servicio de asesoría.', tiempo: 'hace 2 días', tipo: 'alumno' },
      { id: 6, canalId: 'resultados', autor: 'María García', avatar: 'MG', alumnoId: 2, texto: 'Terminé mi elevator pitch y ya lo estoy usando en LinkedIn. Feedback bien recibido.', tiempo: 'hace 1 día', tipo: 'alumno' },
    ];
  }

  private getInitialTickets(): Ticket[] {
    return [
      {
        id: 1,
        alumnoId: 1,
        asunto: 'Duda sobre formato del entregable',
        estado: 'abierto',
        createdAt: '2026-03-03T10:00:00',
        assignedTo: 1,
        categoria: 'contenido' as const,
        prioridad: 'normal' as const,
        mensajes: [
          { id: 1, ticketId: 1, autor: 'alumno', texto: 'Hola, ¿el ejercicio de propuesta de valor se envía en PDF o en el Doc?', tiempo: '2026-03-03T10:00:00' },
          { id: 2, ticketId: 1, autor: 'mentor', texto: 'Podés mandarlo en Doc compartido. Preferimos ese formato para poder comentar directamente.', tiempo: '2026-03-03T11:30:00' },
        ],
      },
      {
        id: 2,
        alumnoId: 2,
        asunto: 'No puedo acceder al Módulo 2',
        estado: 'cerrado',
        createdAt: '2026-03-02T14:00:00',
        closedAt: '2026-03-02T16:00:00',
        assignedTo: null,
        categoria: 'tecnico' as const,
        prioridad: 'alta' as const,
        mensajes: [
          { id: 3, ticketId: 2, autor: 'alumno', texto: 'Me dice que el Módulo 2 está bloqueado. ¿Qué debo hacer?', tiempo: '2026-03-02T14:00:00' },
          { id: 4, ticketId: 2, autor: 'mentor', texto: 'Tenés que completar la evaluación del Módulo 1 primero. Después se desbloquea automáticamente.', tiempo: '2026-03-02T15:00:00' },
          { id: 5, ticketId: 2, autor: 'alumno', texto: '¡Listo, ya pude! Gracias.', tiempo: '2026-03-02T15:30:00' },
          { id: 6, ticketId: 2, autor: 'mentor', texto: 'De nada. Cualquier cosa avisame.', tiempo: '2026-03-02T16:00:00' },
        ],
      },
    ];
  }

  getPostsByCanal(canalId: string): CanalPost[] {
    return this.posts().filter((p) => p.canalId === canalId);
  }

  addPost(canalId: 'presentaciones' | 'dudas' | 'resultados', autor: string, avatar: string, alumnoId: number | null, texto: string, tipo: 'alumno' | 'mentor'): void {
    const maxId = Math.max(0, ...this.posts().map((p) => p.id));
    this.posts.update((list) => [
      ...list,
      { id: maxId + 1, canalId, autor, avatar, alumnoId, texto, tiempo: 'hace un momento', tipo },
    ]);
  }

  getTicketsAbiertos(): Ticket[] {
    return this.tickets().filter((t) => t.estado === 'abierto');
  }

  getTicketsPorAlumno(alumnoId: number): Ticket[] {
    return this.tickets().filter((t) => t.alumnoId === alumnoId);
  }

  crearTicket(
    alumnoId: number,
    asunto: string,
    primerMensaje: string,
    options?: { assignedTo?: number | null; categoria?: Ticket['categoria']; prioridad?: Ticket['prioridad'] }
  ): Ticket {
    const maxId = Math.max(0, ...this.tickets().map((t) => t.id));
    const maxMsgId = Math.max(0, ...this.tickets().flatMap((t) => t.mensajes).map((m) => m.id));
    const ticket: Ticket = {
      id: maxId + 1,
      alumnoId,
      asunto,
      estado: 'abierto',
      createdAt: new Date().toISOString(),
      mensajes: [
        { id: maxMsgId + 1, ticketId: maxId + 1, autor: 'alumno', texto: primerMensaje, tiempo: new Date().toISOString() },
      ],
      assignedTo: options?.assignedTo ?? null,
      categoria: options?.categoria ?? 'consulta',
      prioridad: options?.prioridad ?? 'normal',
    };
    this.tickets.update((list) => [...list, ticket]);
    return ticket;
  }

  asignarTicket(ticketId: number, assignedTo: number | null): void {
    this.tickets.update((list) =>
      list.map((t) => (t.id === ticketId ? { ...t, assignedTo } : t))
    );
  }

  addMensaje(ticketId: number, autor: 'alumno' | 'mentor', texto: string): void {
    const tickets = this.tickets();
    const t = tickets.find((x) => x.id === ticketId);
    if (!t) return;
    const maxId = Math.max(0, ...t.mensajes.map((m) => m.id));
    t.mensajes.push({
      id: maxId + 1,
      ticketId,
      autor,
      texto,
      tiempo: new Date().toISOString(),
    });
    this.tickets.set([...tickets]);
    if (autor === 'mentor') {
      this.addNotifAlumno(t.alumnoId, 'Tu mentor te respondió', t.asunto);
    }
  }

  private notifsAlumno = signal<Record<number, Array<{ id: number; mensaje: string; sub: string; leida: boolean }>>>({
    1: [{ id: 1, mensaje: 'Tu mentor te respondió', sub: 'Duda sobre formato del entregable', leida: false }],
  });
  addNotifAlumno(alumnoId: number, mensaje: string, sub: string): void {
    const map = this.notifsAlumno();
    const list = map[alumnoId] ?? [];
    const maxId = Math.max(0, ...list.map((n) => n.id));
    this.notifsAlumno.set({ ...map, [alumnoId]: [...list, { id: maxId + 1, mensaje, sub, leida: false }] });
  }
  getNotifsAlumno(alumnoId: number) { return this.notifsAlumno()[alumnoId] ?? []; }
  marcarNotifAlumnoLeida(alumnoId: number, id: number): void {
    const map = this.notifsAlumno();
    const list = (map[alumnoId] ?? []).map((n) => (n.id === id ? { ...n, leida: true } : n));
    this.notifsAlumno.set({ ...map, [alumnoId]: list });
  }
  countNoLeidasAlumno(alumnoId: number): number {
    return this.getNotifsAlumno(alumnoId).filter((n) => !n.leida).length;
  }

  cerrarTicket(ticketId: number): void {
    const tickets = this.tickets();
    const t = tickets.find((x) => x.id === ticketId);
    if (t) {
      t.estado = 'cerrado';
      t.closedAt = new Date().toISOString();
      this.tickets.set([...tickets]);
    }
  }

  getTicket(ticketId: number): Ticket | undefined {
    return this.tickets().find((t) => t.id === ticketId);
  }

  addNotificacion(m: { tipo: string; mensaje: string; sub: string; ticketId?: number; alumnoId?: number }): void {
    const list = this.notificaciones();
    const maxId = Math.max(0, ...list.map((n) => n.id));
    this.notificaciones.set([
      ...list,
      { id: maxId + 1, ...m, leida: false },
    ]);
  }

  marcarNotificacionLeida(id: number): void {
    this.notificaciones.update((list) =>
      list.map((n) => (n.id === id ? { ...n, leida: true } : n))
    );
  }

  marcarTodasLeidas(): void {
    this.notificaciones.update((list) => list.map((n) => ({ ...n, leida: true })));
  }

  countNoLeidas(): number {
    return this.notificaciones().filter((n) => !n.leida).length;
  }
}

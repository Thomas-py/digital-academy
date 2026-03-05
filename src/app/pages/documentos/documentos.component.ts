import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AcademyDataService } from '../../core/services/academy-data.service';
import type { Documento } from '../../core/models/academy.models';

@Component({
  selector: 'app-documentos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">

      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold">Documentos para alumnos</h1>
          <p class="text-sm text-muted-foreground mt-1">Plantillas, contratos y guías disponibles en el portal del alumno</p>
        </div>
        <button (click)="abrirForm()" class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          + Nuevo documento
        </button>
      </div>

      <!-- Búsqueda + filtros -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            type="text"
            [ngModel]="busqueda()"
            (ngModelChange)="busqueda.set($event)"
            placeholder="Buscar por nombre, descripción o módulo..."
            class="w-full rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm"
          />
        </div>
        <select [ngModel]="filtroTipo()" (ngModelChange)="filtroTipo.set($event)"
          class="rounded-lg border border-border bg-background px-3 py-2 text-sm min-w-[140px]">
          <option value="">Todos los tipos</option>
          <option value="plantilla">Plantilla</option>
          <option value="contrato">Contrato</option>
          <option value="ejercicio">Ejercicio</option>
          <option value="guia">Guía</option>
        </select>
      </div>

      <!-- Tabla -->
      <div class="rounded-xl border border-border bg-card overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-muted/30">
            <tr>
              <th class="px-5 py-3 text-left font-medium">Documento</th>
              <th class="px-5 py-3 text-left font-medium hidden sm:table-cell">Módulo</th>
              <th class="px-5 py-3 text-left font-medium">Tipo</th>
              <th class="px-5 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (d of documentosFiltrados(); track d.id) {
              <tr class="border-t border-border hover:bg-secondary/30 transition-colors">
                <td class="px-5 py-4">
                  <div>
                    <p class="font-medium">{{ d.nombre }}</p>
                    <p class="text-xs text-muted-foreground">{{ d.descripcion }}</p>
                  </div>
                </td>
                <td class="px-5 py-4 hidden sm:table-cell text-muted-foreground">{{ d.modulo }}</td>
                <td class="px-5 py-4">
                  <span class="rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="tipoClass(d.tipo)">
                    {{ tipoLabel(d.tipo) }}
                  </span>
                </td>
                <td class="px-5 py-4 text-right">
                  <div class="flex items-center justify-end gap-3">
                    <a [href]="d.url" target="_blank" class="text-primary hover:underline text-xs">Abrir</a>
                    <button (click)="confirmarEliminar(d)" class="text-destructive hover:text-destructive/80 text-xs transition-colors">Eliminar</button>
                  </div>
                </td>
              </tr>
            }
            @if (documentosFiltrados().length === 0) {
              <tr>
                <td colspan="4" class="px-5 py-10 text-center text-sm text-muted-foreground">
                  @if (busqueda() || filtroTipo()) {
                    No se encontraron documentos con ese filtro.
                  } @else {
                    No hay documentos aún. Agregá el primero.
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
        @if (academy.documentos.length > 0) {
          <div class="px-5 py-3 border-t border-border bg-muted/10">
            <p class="text-xs text-muted-foreground">
              Mostrando {{ documentosFiltrados().length }} de {{ academy.documentos.length }} documentos
            </p>
          </div>
        }
      </div>

    </div>

    <!-- Modal: nuevo documento -->
    @if (showForm()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-md w-full shadow-xl">
          <h3 class="text-lg font-bold mb-4">Nuevo documento</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Nombre *</label>
              <input type="text" [(ngModel)]="form.nombre" placeholder="Ej: Plantilla de Avatar de Cliente"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Descripción</label>
              <input type="text" [(ngModel)]="form.descripcion" placeholder="Breve descripción del documento"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">URL (Drive, Notion, etc.) *</label>
              <input type="url" [(ngModel)]="form.url" placeholder="https://..."
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                [class.border-destructive]="urlError()">
              @if (urlError()) {
                <p class="text-xs text-destructive mt-1">Ingresá una URL válida (debe comenzar con https://)</p>
              }
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Módulo</label>
              <input type="text" [(ngModel)]="form.modulo" placeholder="Ej: Módulo 2 – Nicho"
                class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            </div>
            <div>
              <label class="block text-xs font-medium text-muted-foreground mb-1">Tipo</label>
              <select [(ngModel)]="form.tipo" class="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="plantilla">Plantilla</option>
                <option value="contrato">Contrato</option>
                <option value="ejercicio">Ejercicio</option>
                <option value="guia">Guía</option>
              </select>
            </div>
            @if (errorForm()) {
              <p class="text-xs text-destructive">{{ errorForm() }}</p>
            }
          </div>
          <div class="flex gap-3 mt-6">
            <button type="button" (click)="cancelar()" class="flex-1 rounded-lg border border-border py-2 text-sm hover:bg-secondary">Cancelar</button>
            <button type="button" (click)="save()" class="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Guardar</button>
          </div>
        </div>
      </div>
    }

    <!-- Modal: confirmar eliminación -->
    @if (docAEliminar()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div class="rounded-xl border border-border bg-card p-6 max-w-sm w-full shadow-xl">
          <h3 class="font-semibold mb-2">¿Eliminar documento?</h3>
          <p class="text-sm text-muted-foreground mb-4">
            Se eliminará <strong>"{{ docAEliminar()!.nombre }}"</strong>. Esta acción no se puede deshacer.
          </p>
          <div class="flex gap-2 justify-end">
            <button (click)="docAEliminar.set(null)" class="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary">
              Cancelar
            </button>
            <button (click)="eliminar()"
              class="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class DocumentosComponent {
  showForm = signal(false);
  urlError = signal(false);
  errorForm = signal('');
  docAEliminar = signal<Documento | null>(null);

  busqueda = signal('');
  filtroTipo = signal('');

  form = { nombre: '', descripcion: '', url: '', modulo: '', tipo: 'plantilla' as Documento['tipo'] };

  constructor(public academy: AcademyDataService) {}

  documentosFiltrados = computed(() => {
    const docs = this.academy.documentos;
    const q = this.busqueda().toLowerCase().trim();
    const tipo = this.filtroTipo();
    return docs.filter((d) => {
      const matchQ = !q || d.nombre.toLowerCase().includes(q) || d.descripcion.toLowerCase().includes(q) || d.modulo.toLowerCase().includes(q);
      const matchTipo = !tipo || d.tipo === tipo;
      return matchQ && matchTipo;
    });
  });

  abrirForm(): void {
    this.form = { nombre: '', descripcion: '', url: '', modulo: '', tipo: 'plantilla' };
    this.errorForm.set('');
    this.urlError.set(false);
    this.showForm.set(true);
  }

  cancelar(): void {
    this.showForm.set(false);
    this.errorForm.set('');
  }

  save(): void {
    if (!this.form.nombre.trim()) { this.errorForm.set('El nombre es obligatorio.'); return; }
    if (!this.form.url.trim()) { this.errorForm.set('La URL es obligatoria.'); this.urlError.set(true); return; }
    try {
      new URL(this.form.url);
    } catch {
      this.errorForm.set('Ingresá una URL válida.');
      this.urlError.set(true);
      return;
    }
    this.urlError.set(false);
    this.errorForm.set('');
    this.academy.addDocumento({
      nombre: this.form.nombre.trim(),
      descripcion: this.form.descripcion.trim(),
      url: this.form.url.trim(),
      modulo: this.form.modulo.trim() || 'General',
      tipo: this.form.tipo,
    });
    this.showForm.set(false);
  }

  confirmarEliminar(d: Documento): void {
    this.docAEliminar.set(d);
  }

  eliminar(): void {
    const d = this.docAEliminar();
    if (d) this.academy.removeDocumento(d.id);
    this.docAEliminar.set(null);
  }

  tipoLabel(tipo: string): string {
    const map: Record<string, string> = { plantilla: 'Plantilla', contrato: 'Contrato', ejercicio: 'Ejercicio', guia: 'Guía' };
    return map[tipo] ?? tipo;
  }

  tipoClass(tipo: string): string {
    const map: Record<string, string> = {
      plantilla: 'bg-primary/10 text-primary',
      contrato: 'bg-warning/10 text-warning',
      ejercicio: 'bg-success/10 text-success',
      guia: 'bg-secondary text-muted-foreground',
    };
    return map[tipo] ?? 'bg-muted text-muted-foreground';
  }
}

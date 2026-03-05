import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CardVariant = 'default' | 'overflow' | 'stat';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardAccent = 'primary' | 'success' | 'destructive' | 'info' | 'warning';

/**
 * CardComponent — Átomo base del design system.
 *
 * Reemplaza el patrón hardcodeado `rounded-xl border border-border bg-card p-6`
 * que aparece 36+ veces en el codebase.
 *
 * @example
 * <!-- Tarjeta simple -->
 * <app-card>Contenido</app-card>
 *
 * @example
 * <!-- Tarjeta de métrica con acento lateral -->
 * <app-card variant="stat" accent="success" padding="sm">
 *   <p class="text-2xl font-bold">$12.500</p>
 *   <p class="text-sm text-muted-foreground">Total ventas</p>
 * </app-card>
 *
 * @example
 * <!-- Tarjeta sin padding (para tablas/listas) -->
 * <app-card variant="overflow" padding="none">
 *   <app-card-header title="Alumnos" />
 *   <table>...</table>
 * </app-card>
 */
@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  template: `<ng-content />`,
  host: {
    '[class]': 'hostClass()',
  },
})
export class CardComponent {
  variant = input<CardVariant>('default');
  padding = input<CardPadding>('md');
  accent = input<CardAccent | undefined>(undefined);

  hostClass = computed(() => {
    const base = 'block rounded-xl border border-border bg-card';

    const paddingMap: Record<CardPadding, string> = {
      none: '',
      sm: 'p-4',
      md: 'p-5',
      lg: 'p-6',
    };

    const accentMap: Record<CardAccent, string> = {
      primary: 'border-l-4 border-l-primary',
      success: 'border-l-4 border-l-success',
      destructive: 'border-l-4 border-l-destructive',
      info: 'border-l-4 border-l-info',
      warning: 'border-l-4 border-l-warning',
    };

    const variantMap: Record<CardVariant, string> = {
      default: '',
      overflow: 'overflow-hidden',
      stat: '',
    };

    const parts = [
      base,
      paddingMap[this.padding()],
      variantMap[this.variant()],
      this.accent() ? accentMap[this.accent()!] : '',
    ];

    return parts.filter(Boolean).join(' ');
  });
}

/**
 * CardHeaderComponent — Encabezado con borde inferior para cards tipo tabla/lista.
 *
 * @example
 * <app-card variant="overflow" padding="none">
 *   <app-card-header title="Alertas">
 *     <span badge class="badge-destructive">2 urgentes</span>
 *   </app-card-header>
 *   ...
 * </app-card>
 */
@Component({
  selector: 'app-card-header',
  standalone: true,
  template: `
    <div class="flex items-center justify-between p-4 border-b border-border">
      <h3 class="font-semibold">{{ title() }}</h3>
      <ng-content />
    </div>
  `,
})
export class CardHeaderComponent {
  title = input.required<string>();
}

/**
 * CardStatComponent — Variante de métrica con valor grande + label.
 * Simplifica el patrón más repetido del dashboard.
 *
 * @example
 * <app-card-stat label="Alumnos activos" [value]="metrics().activos" accent="primary" />
 */
@Component({
  selector: 'app-card-stat',
  standalone: true,
  imports: [CardComponent],
  template: `
    <app-card variant="stat" padding="sm" [accent]="accent()">
      <p class="text-2xl font-bold">{{ value() }}</p>
      <p class="text-sm text-muted-foreground">{{ label() }}</p>
      <ng-content />
    </app-card>
  `,
})
export class CardStatComponent {
  value = input.required<string | number>();
  label = input.required<string>();
  accent = input<CardAccent | undefined>(undefined);
}

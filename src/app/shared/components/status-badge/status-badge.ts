import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-300 bg-amber-50 text-amber-800',
  danger: 'border-rose-300 bg-rose-50 text-rose-800',
  info: 'border-sky-300 bg-sky-50 text-sky-800',
  neutral: 'border-slate-300 bg-slate-100 text-slate-700',
};

const TONE_ICONS: Record<BadgeTone, string> = {
  success: 'check_circle',
  warning: 'schedule',
  danger: 'cancel',
  info: 'info',
  neutral: 'remove_circle_outline',
};

@Component({
  selector: 'app-status-badge',
  imports: [MatIconModule],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');

  protected readonly toneClass = computed(() => TONE_CLASSES[this.tone()]);
  protected readonly iconName = computed(() => TONE_ICONS[this.tone()]);
}

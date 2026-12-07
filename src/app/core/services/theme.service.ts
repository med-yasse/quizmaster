import { effect, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLE_THEME = 'qm_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly sombre = signal(localStorage.getItem(CLE_THEME) === 'sombre');

  constructor() {
    effect(() => {
      const theme = this.sombre() ? 'sombre' : 'clair';
      this.document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(CLE_THEME, theme);
    });
  }

  basculer(): void {
    this.sombre.update((v) => !v);
  }
}

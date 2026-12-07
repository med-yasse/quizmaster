import { Component, inject } from '@angular/core';
import { I18nService, LangueCode } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-langue-selector',
  templateUrl: './langue-selector.component.html',
  styleUrl: './langue-selector.component.scss'
})
export class LangueSelectorComponent {
  readonly i18n = inject(I18nService);

  readonly etiquettes: Record<LangueCode, string> = {
    ar: 'العربية',
    fr: 'Français',
    en: 'English'
  };

  choisir(langue: LangueCode): void {
    this.i18n.changer(langue);
  }
}

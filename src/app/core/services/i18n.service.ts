import { computed, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type LangueCode = 'ar' | 'fr' | 'en';

const CLE_LANGUE = 'qm_langue';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);

  readonly langues: LangueCode[] = ['ar', 'fr', 'en'];
  readonly langue = signal<LangueCode>(this.langueInitiale());
  readonly direction = computed(() => (this.langue() === 'ar' ? 'rtl' : 'ltr'));

  private readonly traductions = signal<Record<string, string>>({});

  initialiser(): Promise<void> {
    return this.charger(this.langue());
  }

  changer(langue: LangueCode): Promise<void> {
    return this.charger(langue);
  }

  t(cle: string, parametres?: Record<string, string | number>): string {
    let texte = this.traductions()[cle] ?? cle;
    if (parametres) {
      for (const [nom, valeur] of Object.entries(parametres)) {
        texte = texte.replaceAll(`{${nom}}`, String(valeur));
      }
    }
    return texte;
  }

  formaterDate(dateIso: string): string {
    const locale = this.langue() === 'ar' ? 'ar-MA' : this.langue();
    return new Date(dateIso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
  }

  private async charger(langue: LangueCode): Promise<void> {
    try {
      const donnees = await firstValueFrom(this.http.get<Record<string, string>>(`assets/i18n/${langue}.json`));
      this.traductions.set(donnees);
    } catch {
      this.traductions.set({});
    }
    this.langue.set(langue);
    localStorage.setItem(CLE_LANGUE, langue);
    this.document.documentElement.lang = langue;
    this.document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
  }

  private langueInitiale(): LangueCode {
    const enregistree = localStorage.getItem(CLE_LANGUE);
    return enregistree === 'ar' || enregistree === 'fr' || enregistree === 'en' ? enregistree : 'fr';
  }
}
